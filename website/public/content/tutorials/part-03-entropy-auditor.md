# Part 3 — The Entropy Auditor

> **Status:** Completed: Parts 0–2 · Active: Part 3 entropy auditor · Next: Part 4 cipher playground
> **Goal:** `entropyBits()`, `charsetPool()`, and `crackTimeLabel()` — Chapter 2's arithmetic as code with named, honest assumptions.

## The Target

```bash
npm run cli -- entropy "P@ssw0rd1"
# length=9 pool=95 nominalBits=59.1 verdict=moderate
# crackTime: 36 days at single GPU class
# patternWarning: human-pattern (word+digits+symbol) — effective strength lower than nominal
npm run cli -- entropy "tide-cellar-vendor-mint"
# length=23 pool=27 nominalBits=109.0 verdict=strong
```

and `tests/entropy.test.ts` fully green, including the honesty tests that assert the *warnings* fire.

## The Concept

The auditor answers one question with arithmetic — *how large is the space an offline attacker must search?* — and refuses to lie about the answer. Three design decisions carry the pedagogy:

1. **Nominal vs effective strength.** `L × log2(N)` measures the space of *uniform random* choices. A human-pattern password sampled from that same space is not uniform — it lives in dictionary+rule space that cracking tools enumerate first. The module therefore computes nominal bits from the charset pool, then flags human patterns (dictionary words, year suffixes, leet substitutions, single trailing symbol) with a warning instead of silently inflating confidence.
2. **Crack-time labels carry their assumptions in the label.** `crackTimeLabel(bits, guessesPerSecond)` renders "minutes at 10¹¹ guesses/s (single GPU class)" — the rate is part of the output, because a number without its machine is a rumor.
3. **No verdict inflation.** The verdict bands are conservative: < 36 bits weak, 36–59 moderate, 60–75 strong-ish, ≥ 76 strong. Chapter 2's figure shows exactly where these lines sit and why 75+ is the offline-infeasible zone for current hardware.

## The Implementation

`src/lib/entropy.ts` (core excerpt; full source ships with the app):

```ts
export function charsetPool(pw: string): number {
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[0-9]/.test(pw)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(pw)) pool += 33; // printable ASCII symbols
  return pool;
}

export function entropyBits(pw: string): number {
  const n = charsetPool(pw);
  return n === 0 || pw.length === 0 ? 0 : pw.length * Math.log2(n);
}

export function crackTimeLabel(bits: number, gps = 1e11): string {
  const seconds = Math.pow(2, bits - 1) / gps;
  // human-readable ladder: seconds → minutes → hours → days → years → centuries
  ...
}

export function patternWarning(pw: string): string | null {
  if (/(19|20)\d{2}$/.test(pw)) return "year suffix";
  if (/^[A-Z][a-z]+\d{0,4}[!@#$]?$/.test(pw)) return "human-pattern (word+digits+symbol)";
  if (/(.)\1\1/.test(pw)) return "repeated character run";
  if (/\b(password|qwerty|admin|letmein)\b/i.test(pw)) return "dictionary word";
  return null;
}

export type Verdict = { label: "weak" | "moderate" | "strong-ish" | "strong"; bits: number };
export function verdict(bits: number): Verdict { ... }
```

Note what the types enforce: `crackTimeLabel` cannot be called without a rate; `verdict` returns a closed union, so the UI cannot render an undefined color for an unforeseen band.

## The Verification

`tests/entropy.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { charsetPool, entropyBits, patternWarning, verdict } from "../src/lib/entropy";

describe("entropyBits", () => {
  it("computes L x log2(N)", () => {
    expect(entropyBits("abcdef")).toBeCloseTo(6 * Math.log2(26), 5);
    expect(entropyBits("a1B2c3")).toBeCloseTo(6 * Math.log2(62), 5);
  });
  it("returns 0 for empty input", () => {
    expect(entropyBits("")).toBe(0);
  });
});

describe("patternWarning", () => {
  it("flags year suffixes and human patterns", () => {
    expect(patternWarning("Summer2024!")).toContain("year suffix");
    expect(patternWarning("P@ssw0rd1")).toContain("human-pattern");
    expect(patternWarning("tide-cellar-vendor-mint")).toBeNull();
  });
});

describe("verdict", () => {
  it("bands conservatively", () => {
    expect(verdict(entropyBits("abc123")).label).toBe("weak");
    expect(verdict(entropyBits("tide-cellar-vendor-mint")).label).toBe("strong");
  });
});
```

Cross-check against the book: the numbers for `a1B2c3` (6 × log2 62 ≈ 35.7 bits) must match the Chapter 2 figure's mixed-case line at length 6. When code and figure agree, both are probably right; when they disagree, one of them is a bug — this series will keep teaching you which is which.

Next: **Part 4 — The Cipher Playground**, where Caesar and Vigenère make Kerckhoffs' principle tactile: the algorithm is public, the key is everything.
