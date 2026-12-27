import { describe, expect, it } from "vitest";
import { parseCidr, contains, ipToInt } from "../src/lib/subnet";

describe("parseCidr", () => {
  it("computes the classic /24", () => {
    const s = parseCidr("10.0.5.20/24");
    expect(s).not.toBeNull();
    expect(s!.network).toBe("10.0.5.0");
    expect(s!.broadcast).toBe("10.0.5.255");
    expect(s!.totalHosts).toBe(254);
    expect(s!.wildcard).toBe("0.0.0.255");
    expect(s!.firstHost).toBe("10.0.5.1");
    expect(s!.lastHost).toBe("10.0.5.254");
    expect(s!.mask).toBe("255.255.255.0");
  });
  it("handles /31 point-to-point and /32 host routes", () => {
    expect(parseCidr("10.0.5.20/31")!.totalHosts).toBe(2);
    expect(parseCidr("10.0.5.20/31")!.firstHost).toBe("10.0.5.20");
    expect(parseCidr("10.0.5.20/32")!.totalHosts).toBe(1);
    expect(parseCidr("10.0.5.20/32")!.network).toBe("10.0.5.20");
  });
  it("defaults to /24 when prefix omitted", () => {
    expect(parseCidr("192.168.56.0")!.prefix).toBe(24);
  });
  it("rejects malformed input with null, never throws", () => {
    for (const bad of [
      "10.0.5", "10.0.5.20/33", "10.0.5.999/24", "abc", "10.0.5.20/x",
      "017.0.0.1/8", "10.0.5.20 /24", "", "10.0.5.20.1/24",
    ]) {
      expect(parseCidr(bad)).toBeNull();
    }
  });
});

describe("contains", () => {
  it("agrees with human intuition", () => {
    const s = parseCidr("10.0.5.20/24")!;
    expect(contains(s, "10.0.5.254")).toBe(true);
    expect(contains(s, "10.0.6.1")).toBe(false);
    expect(contains(s, "nonsense")).toBe(false);
  });
  it("handles /0 and /32 extremes", () => {
    expect(contains(parseCidr("0.0.0.0/0")!, "203.0.113.9")).toBe(true);
    expect(contains(parseCidr("10.0.5.20/32")!, "10.0.5.20")).toBe(true);
    expect(contains(parseCidr("10.0.5.20/32")!, "10.0.5.21")).toBe(false);
  });
});

describe("ipToInt", () => {
  it("round-trips through ipToStr semantics", () => {
    expect(ipToInt("0.0.0.0")).toBe(0);
    expect(ipToInt("255.255.255.255")).toBe(4294967295);
    expect(ipToInt("10.0.5.20")).toBe(10 * 2 ** 24 + 5 * 2 ** 8 + 20);
  });
});
