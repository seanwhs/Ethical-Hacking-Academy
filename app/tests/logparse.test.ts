import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { parseAuthLine, parseLog, detectBruteForce, summarize } from "../src/lib/logparse";

const L = (ts: string, kind: "Failed" | "Accepted", user: string, ip: string) =>
  `Jan 12 ${ts} host sshd[1]: ${kind} password for ${user} from ${ip} port 1 ssh2`;

describe("parseAuthLine", () => {
  it("parses accepted/failed including 'invalid user' prefix", () => {
    expect(parseAuthLine(L("03:14:22", "Failed", "root", "203.0.113.66"))).toMatchObject({
      kind: "failed",
      user: "root",
      ip: "203.0.113.66",
    });
    expect(
      parseAuthLine(
        "Jan 12 03:14:22 host sshd[1]: Failed password for invalid user admin from 9.9.9.9 port 1 ssh2"
      )
    ).toMatchObject({ kind: "failed", user: "admin" });
  });
  it("returns null (counted as skipped) for malformed lines", () => {
    expect(parseAuthLine("garbage line")).toBeNull();
    expect(parseAuthLine("Jan 32 03:14:22 host sshd[1]: Failed password for a from 1.2.3.4")).toBeNull();
    expect(parseAuthLine("Foo 12 03:14:22 host sshd[1]: Failed password for a from 1.2.3.4")).toBeNull();
    expect(parseAuthLine("<binary-looking garbage ???>")).toBeNull();
  });
  it("applies the explicit year (deterministic timestamps)", () => {
    expect(parseAuthLine(L("03:14:22", "Failed", "root", "1.2.3.4"), 2024)!.ts).toBe(
      Date.UTC(2024, 0, 12, 3, 14, 22) / 1000
    );
  });
});

describe("parseLog + summarize", () => {
  it("parses the shipped fixture with counted skips", () => {
    const text = readFileSync(new URL("./fixtures/auth-sample.log", import.meta.url), "utf8");
    const report = parseLog(text, 2024);
    expect(report.total).toBe(13);
    expect(report.events.length).toBe(10);
    expect(report.skipped).toBe(3);
    const sum = summarize(report);
    expect(sum.failed).toBe(9);
    expect(sum.accepted).toBe(1);
    expect(sum.topIp).toBe("203.0.113.66");
  });
});

describe("detectBruteForce", () => {
  const ev = (s: number, ip: string) => ({ ts: s, kind: "failed" as const, user: "root", ip });
  it("flags 5 failures inside 120s, not 4", () => {
    const events = [0, 30, 60, 90, 110].map((m) => ev(m, "203.0.113.66"));
    expect(detectBruteForce(events, { threshold: 5, windowSeconds: 120 }).length).toBe(1);
    expect(detectBruteForce(events.slice(0, 4), { threshold: 5, windowSeconds: 120 }).length).toBe(0);
  });
  it("window is sliding, not bucketed", () => {
    const events = [0, 30, 60, 150, 180, 210].map((m) => ev(m, "9.9.9.9"));
    expect(detectBruteForce(events, { threshold: 5, windowSeconds: 220 }).length).toBe(1);
  });
  it("ignores accepted-only traffic and sorts suspects by count", () => {
    const events = [0, 1, 2, 3, 4].map((m) => ({ ...ev(m, "8.8.8.8"), kind: "accepted" as const }));
    expect(detectBruteForce(events, { threshold: 5, windowSeconds: 120 }).length).toBe(0);
    const mixed = [
      ...[0, 30, 60].map((m) => ev(m, "9.9.9.9")),
      ...[0, 30, 60, 90, 120].map((m) => ev(m, "7.7.7.7")),
    ];
    const found = detectBruteForce(mixed, { threshold: 3, windowSeconds: 300 });
    expect(found[0]!.ip).toBe("7.7.7.7");
    expect(found[1]!.ip).toBe("9.9.9.9");
  });
  it("finds the fixture suspect", () => {
    const text = readFileSync(new URL("./fixtures/auth-sample.log", import.meta.url), "utf8");
    const report = parseLog(text, 2024);
    const found = detectBruteForce(report.events, { threshold: 5, windowSeconds: 120 });
    expect(found.length).toBe(1);
    expect(found[0]!.ip).toBe("203.0.113.66");
    expect(found[0]!.count).toBe(9);
  });
});
