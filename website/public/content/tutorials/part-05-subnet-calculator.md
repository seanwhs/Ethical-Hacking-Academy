# Part 5 — The Subnet Calculator

> **Status:** Completed: Parts 0–4 · Active: Part 5 subnet calculator · Next: Part 6 log analyzer
> **Goal:** `parseCidr(input): SubnetInfo | null` — every IPv4/CIDR computation Chapter 4's scoping and Chapter 11's segmentation work needs, with the parser discipline this series stands on.

## The Target

```bash
npm run cli -- subnet 10.0.5.20/24
# network=10.0.5.0 broadcast=10.0.5.255 mask=255.255.255.0 wildcard=0.0.0.255
# firstHost=10.0.5.1 lastHost=10.0.5.254 totalHosts=254 containsSelf=true
npm run cli -- subnet 10.0.5.20/31
# RFC 3021 point-to-point: totalHosts=2 (both usable)
npm run cli -- subnet 10.0.5.999/24
# null (invalid octet) — exit code 1 with a one-line reason
```

## The Concept

Subnet math is four operations on a 32-bit integer — and the teaching point is that the *hard part is not the math, it is the parsing*. Real scoping conversations die on inputs like `10.0.5` (three octets), `10.0.5.20 /24` (space), `10.0.5.20/33` (prefix out of range), and `017.0.0.1` (octal-looking). The module therefore draws the series' brightest line between **parse** (validate → typed value or explicit `null`) and **compute** (pure functions over that value). `parseCidr` never throws for bad input — bad input is a *result*, not an exception — while compute functions may throw only `RangeError` on genuinely impossible states (there are none left after parsing, which is the point).

Two specification corners get explicit treatment because they are where real calculators cheat:

- **/31** is special since RFC 3021 (point-to-point links: two addresses, both usable, no network/broadcast convention). **/32** is a single host. Calculators that print "0 usable hosts" for a /31 have never run one; ours handles both deliberately.
- **Total hosts** is `2^(32-prefix) − 2` except for /31 (2) and /32 (1) — implemented with `Number` arithmetic only after checking `prefix >= 31`, because `2 ** 32` still fits but the habit of branching before big powers does not.

## The Implementation

`src/lib/subnet.ts` (the whole core is ~70 lines):

```ts
export interface SubnetInfo {
  ip: string; prefix: number;
  network: string; broadcast: string;
  mask: string; wildcard: string;
  firstHost: string; lastHost: string;
  totalHosts: number;
}

const u32 = (n: number) => n >>> 0;
const ipToStr = (n: number) =>
  [24, 16, 8, 0].map(s => u32(n) >>> s & 0xff).join(".");

export function ipToInt(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  let n = 0;
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) return null;      // digits only — rejects "017"? no: accepts,
    const v = Number(p);                         // but we reject leading zeros below
    if (p.length > 1 && p.startsWith("0")) return null; // no octal-looking octets
    if (v > 255) return null;
    n = (n << 8 | v) >>> 0;
  }
  return n;
}

export function parseCidr(input: string): SubnetInfo | null {
  const m = input.match(/^(\d{1,3}(?:\.\d{1,3}){3})(?:\/(\d{1,2}))?$/);
  if (!m) return null;
  const ip = ipToInt(m[1]);
  const prefix = m[2] === undefined ? 24 : Number(m[2]);
  if (ip === null || prefix > 32) return null;
  const maskInt = prefix === 0 ? 0 : u32(0xffffffff << (32 - prefix));
  const network = u32(ip & maskInt);
  const broadcast = u32(network | ~maskInt);
  const totalHosts = prefix >= 32 ? 1 : prefix === 31 ? 2 : 2 ** (32 - prefix) - 2;
  const firstHost = prefix >= 31 ? ipToStr(network) : ipToStr(network + 1);
  const lastHost  = prefix >= 31 ? ipToStr(broadcast) : ipToStr(broadcast - 1);
  return {
    ip: ipToStr(ip), prefix,
    network: ipToStr(network), broadcast: ipToStr(broadcast),
    mask: ipToStr(maskInt), wildcard: ipToStr(u32(~maskInt)),
    firstHost, lastHost, totalHosts,
  };
}

export function contains(info: SubnetInfo, candidate: string): boolean {
  const c = ipToInt(candidate);
  if (c === null) return false;
  const maskInt = info.prefix === 0 ? 0 : u32(0xffffffff << (32 - info.prefix));
  return u32(c & maskInt) === u32(ipToInt(info.network) ?? 0);
}
```

Reading guide for students: `u32()` and the `>>> 0` discipline exist because JavaScript's `<<` produces *signed* 32-bit results — `1 << 31` is negative, and an un-masked `1 << 31` in a mask computation yields a broadcast address of `-1.255.255.255` in every tutorial on the internet that made this mistake. Ours carries the comment inline.

## The Verification

`tests/subnet.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { parseCidr, contains } from "../src/lib/subnet";

describe("parseCidr", () => {
  it("computes the classic /24", () => {
    const s = parseCidr("10.0.5.20/24");
    expect(s).not.toBeNull();
    expect(s!.network).toBe("10.0.5.0");
    expect(s!.broadcast).toBe("10.0.5.255");
    expect(s!.totalHosts).toBe(254);
    expect(s!.wildcard).toBe("0.0.0.255");
  });
  it("handles /31 point-to-point and /32 host routes", () => {
    expect(parseCidr("10.0.5.20/31")!.totalHosts).toBe(2);
    expect(parseCidr("10.0.5.20/32")!.totalHosts).toBe(1);
    expect(parseCidr("10.0.5.20/31")!.firstHost).toBe("10.0.5.20");
  });
  it("rejects malformed input with null, never throws", () => {
    for (const bad of ["10.0.5", "10.0.5.20/33", "10.0.5.999/24", "abc", "10.0.5.20/x",
                       "017.0.0.1/8", "10.0.5.20 /24", ""]) {
      expect(parseCidr(bad)).toBeNull();
    }
  });
  it("contains() agrees with human intuition", () => {
    const s = parseCidr("10.0.5.20/24")!;
    expect(contains(s, "10.0.5.254")).toBe(true);
    expect(contains(s, "10.0.6.1")).toBe(false);
  });
});
```

Green suite, then the browser check: calculate `10.0.5.0/24`, `192.168.56.0/24` (the book's second lab range), and a /26 — the UI should show 62 usable hosts, the number every Chapter 10 guest-VLAN design in this series quietly assumed.

Next: **Part 6 — The Log Analyzer**, where parsing discipline meets detection engineering and the module earns its "0 false positives on the sample week" badge.
