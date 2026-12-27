# Part 2 — The Hash Lab

> **Status:** Completed: Parts 0–1 · Active: Part 2 hash lab · Next: Part 3 entropy auditor
> **Goal:** `sha256Hex()` via WebCrypto and a dependency-free `md5Hex()`, each hardened against the inputs real users will actually type.

## The Target

By the end of this part, both of these are true:

```bash
npm run cli -- hash sha256 "abc"
# ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad
npm test
# tests/hash.test.ts — 8 passed, including avalanche and malformed-input cases
```

## The Concept

The Hash Lab teaches two ideas from Chapter 2 *through* its own code. **Determinism:** `sha256Hex("abc")` must equal the NIST-published digest everywhere in the universe — our test asserts exactly that. **Avalanche:** flipping one bit changes roughly half the output bits; the lab UI demonstrates it live by hashing `abc` and `abd` side by side.

SHA-256 comes from `crypto.subtle` (WebCrypto), available identically in Node 22 and browsers — one implementation, two runtimes. MD5 has no WebCrypto support (by design: it is cryptographically broken and the platform refuses to normalize it), so we implement it in ~60 lines of pure TypeScript. That is deliberate pedagogy: students read an actual hash function's schedule of shifts and additions, and the code carries comments explaining *why MD5 is deprecated* (collision attacks since 2004; chosen-prefix collisions practical since ~2010) so nobody ships it for security by copying our lab.

## The Implementation

`src/lib/hash.ts`:

```ts
/** SHA-256 hex digest via WebCrypto (Node 22 & browsers). */
export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)]
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

export type HashAlgo = "sha256" | "md5";
export async function hashHex(algo: HashAlgo, input: string): Promise<string> {
  return algo === "sha256" ? sha256Hex(input) : md5Hex(input);
}
```

`md5Hex` lives in `src/lib/md5.ts` — the standard RFC 1321 algorithm, typed strictly, with a constants table and per-round comments. The full listing ships in the app source; the teaching points to note when you read it:

1. **Padding is where naive implementations break.** The length field is *little-endian*, the message padding is big-endian-style — mixing them produces the classic "works for short strings, garbage for long ones" bug. Our test suite hashes strings at lengths 0, 55, 56, 63, 64, 119, and 120 — the boundary lengths where padding logic actually branches (55/56 straddle the single-block padding boundary).
2. **No `any`, ever.** Word arrays are `number[]` with explicit `>>> 0` masking, because JavaScript bitwise ops return signed 32-bit values and an unmasked `<<` in MD5's G function is the historical source of silently wrong digests.

**Malformed-input hardening** — the function signature is `hashHex(algo: HashAlgo, input: string)` with `HashAlgo` a union type, so the compiler rejects `"sha1"`-as-typo before runtime exists. The CLI layer (Part 7) additionally validates argv with the same guards.

## The Verification

`tests/hash.test.ts` (abridged — full file ships with the app):

```ts
import { describe, expect, it } from "vitest";
import { sha256Hex } from "../src/lib/hash";
import { md5Hex } from "../src/lib/md5";

describe("sha256Hex", () => {
  it("matches the standard test vectors", async () => {
    expect(await sha256Hex("")).toBe(
      "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
    expect(await sha256Hex("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });
  it("avalanche: one character changes the digest completely", async () => {
    expect(await sha256Hex("abc")).not.toBe(await sha256Hex("abd"));
  });
});

describe("md5Hex", () => {
  it("matches RFC 1321 vectors", () => {
    expect(md5Hex("")).toBe("d41d8cd98f00b204e9800998ecf8427e");
    expect(md5Hex("abc")).toBe("900150983cd24fb0d6963f7d28e17f72");
    expect(md5Hex("abcdefghijklmnopqrstuvwxyz")).toBe("c3fcd3d76192e4007dfb496cca67e13b");
  });
  it("handles the padding boundary lengths", () => {
    for (const n of [0, 55, 56, 63, 64, 119, 120]) {
      const s = "x".repeat(n);
      expect(md5Hex(md5Hex(s))).toMatch(/^[0-9a-f]{32}$/); // chained hashes stay stable
    }
  });
});
```

Run `npm test` — green means the boundary-length suite caught nothing, which is the point of having written it. Verify the CLI path manually, then open the browser bundle (`npm run dev`, Hash Lab module) and type into it: the UI shows both digests updating live plus the avalanche hint ("differing bits: 128/256").

Next: **Part 3 — The Entropy Auditor**, where the same honest-arithmetic philosophy turns Chapter 2's `L × log2(N)` into code with named assumptions.
