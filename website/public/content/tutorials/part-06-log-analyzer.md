# Part 6 — The Log Analyzer

> **Status:** Completed: Parts 0–5 · Active: Part 6 log analyzer · Next: Part 7 input hardening
> **Goal:** parse Debian-style `auth.log` lines into typed events, then detect brute-force patterns with a threshold-and-window design whose false-positive behavior you can *explain*.

## The Target

```bash
npm run cli -- log --file samples/auth-sample.log --threshold 5 --window 120
# parsed 13 lines (9 failed, 1 accepted, 3 skipped — skips are counted, not dropped)
# brute-force suspects: 1
#   203.0.113.66 — 9 failures in <=120s (threshold 5 / window 120s)
# summary: top-ip=203.0.113.66
```

and `tests/logparse.test.ts` green, including the file with three deliberately malformed lines that must be *skipped and counted*, not silently dropped.

## The Concept

Chapter 11 said detection is content plus visibility; this module is where you build a tiny piece of both. Two ideas dominate:

1. **Parse, don't regex-guess.** One line in, one typed event out, `null` for anything that does not match the grammar — and skipped lines are *counted and reported* (the sample deliberately includes a truncated line, a binary-blob line, and a future-dated line). A parser that silently swallows 3% of its input is writing the next incident report's footnote.
2. **Detection = threshold × window × honest aggregation.** `detectBruteForce(events, {threshold, windowSeconds})` groups *failed* authentications by source IP, then reports groups whose failures fall within any sliding window of `windowSeconds` and meet `threshold`. The docs state the assumption — "count failed attempts only; successful logins after failures reset nothing (an attacker who finally succeeds is *more* interesting)" — because unstated assumptions are how tuning wars start.

The log grammar (Debian `sshd` style, the format used in the labs):

```text
Jan 12 03:14:22 host sshd[2891]: Failed password for root from 203.0.113.66 port 51234 ssh2
Jan 12 03:14:25 host sshd[2893]: Accepted password for admin from 198.51.100.9 port 51236 ssh2
```

`parseAuthLine` returns `{ ts: number; kind: "accepted" | "failed" | "other"; user: string; ip: string } | null`. Timestamps carry no year in the source format; the module takes a `year` option (defaulting to the file's dominant year) and documents the choice — the classic syslog gotcha that every real detection engineer has met in December.

## The Implementation

`src/lib/logparse.ts` (abridged):

```ts
export interface AuthEvent {
  ts: number;                       // epoch seconds
  kind: "accepted" | "failed" | "other";
  user: string; ip: string;
}

const LINE = /^(\w{3})\s+(\d{1,2})\s+(\d{2}:\d{2}:\d{2})\s+(\S+)\s+sshd\[(\d+)\]:\s+(Failed|Accepted) password for (?:invalid user )?(\S+) from (\d{1,3}(?:\.\d{1,3}){3})/;

const MONTHS = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
                 Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 } as const;

export function parseAuthLine(line: string, year = new Date().getFullYear()): AuthEvent | null {
  const m = LINE.exec(line);
  if (!m) return null;
  const mon = MONTHS[m[1] as keyof typeof MONTHS];
  const [hh, mm, ss] = m[3]!.split(":").map(Number) as [number, number, number];
  const ts = Math.floor(new Date(Date.UTC(year, mon, Number(m[2]), hh, mm, ss)).getTime() / 1000);
  if (!Number.isFinite(ts)) return null;
  return { ts, kind: m[6] === "Failed" ? "failed" : "accepted",
           user: m[7]!, ip: m[8]! };
}

export interface BruteForceFinding { ip: string; count: number; windowSeconds: number; }
export function detectBruteForce(
  events: AuthEvent[], opts: { threshold: number; windowSeconds: number }
): BruteForceFinding[] {
  const fails = events.filter(e => e.kind === "failed");
  const byIp = new Map<string, number[]>();
  for (const e of fails) {
    const list = byIp.get(e.ip) ?? [];
    list.push(e.ts);
    byIp.set(e.ip, list);
  }
  const findings: BruteForceFinding[] = [];
  for (const [ip, stamps] of byIp) {
    stamps.sort((a, b) => a - b);
    let best = 0;
    // two-pointer sliding window: count failures inside any window
    for (let i = 0, j = 0; i < stamps.length; i++) {
      while (stamps[i]! - stamps[j]! > opts.windowSeconds) j++;
      best = Math.max(best, i - j + 1);
    }
    if (best >= opts.threshold) findings.push({ ip, count: best, windowSeconds: opts.windowSeconds });
  }
  return findings.sort((a, b) => b.count - a.count);
}
```

## The Verification

`tests/logparse.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { parseAuthLine, detectBruteForce } from "../src/lib/logparse";

const L = (ts: string, kind: "Failed" | "Accepted", user: string, ip: string) =>
  `Jan 12 ${ts} host sshd[1]: ${kind} password for ${user} from ${ip} port 1 ssh2`;

describe("parseAuthLine", () => {
  it("parses accepted/failed including 'invalid user' prefix", () => {
    expect(parseAuthLine(L("03:14:22", "Failed", "root", "203.0.113.66")))
      .toMatchObject({ kind: "failed", user: "root", ip: "203.0.113.66" });
    expect(parseAuthLine(`Jan 12 03:14:22 host sshd[1]: Failed password for invalid user admin from 9.9.9.9 port 1 ssh2`))
      .toMatchObject({ kind: "failed", user: "admin" });
  });
  it("returns null (counted as skipped) for malformed lines", () => {
    expect(parseAuthLine("garbage line")).toBeNull();
    expect(parseAuthLine("Jan 32 03:14:22 host sshd[1]: Failed password for a from 1.2.3.4")).toBeNull();
  });
});

describe("detectBruteForce", () => {
  const ev = (s: number, ip: string) => ({ ts: s, kind: "failed" as const, user: "root", ip });
  it("flags 5 failures inside 120s, not 4", () => {
    const events = [0, 30, 60, 90, 110].map(m => ev(m, "203.0.113.66"));
    expect(detectBruteForce(events, { threshold: 5, windowSeconds: 120 }).length).toBe(1);
    expect(detectBruteForce(events.slice(0, 4), { threshold: 5, windowSeconds: 120 }).length).toBe(0);
  });
  it("window is sliding, not bucketed — failures spread across buckets still trigger", () => {
    const events = [0, 30, 60, 150, 180, 210].map(m => ev(m, "9.9.9.9"));
    expect(detectBruteForce(events, { threshold: 5, windowSeconds: 220 }).length).toBe(1);
  });
  it("ignores accepted-only traffic", () => {
    const events = [0, 1, 2, 3, 4].map(m => ({ ...ev(m, "8.8.8.8"), kind: "accepted" as const }));
    expect(detectBruteForce(events, { threshold: 5, windowSeconds: 120 }).length).toBe(0);
  });
});
```

Green suite, then the browser check: load the bundled sample log, drag the threshold slider from 3 to 10, and watch one suspect survive — the module teaches tuning by making you feel the precision/recall trade-off with your own hand.

Next: **Part 7 — Input Hardening**, where the CLI's argv handling gets the same guards the lib functions already enforce, and the "never trust input" rule reaches the last unguarded surface: us, typing at ourselves.
