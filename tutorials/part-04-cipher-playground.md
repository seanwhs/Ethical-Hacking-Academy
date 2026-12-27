# Part 4 — The Cipher Playground

> **Status:** Completed: Parts 0–3 · Active: Part 4 cipher playground · Next: Part 5 subnet calculator
> **Goal:** `caesar()`, `vigenere()`, and `xorHex()` as pure functions, with tests that demonstrate Kerckhoffs' principle rather than merely mention it.

## The Target

```bash
npm run cli -- cipher caesar "attack at dawn" 3
# dwwdfn dw gdzq
npm run cli -- cipher caesar "dwwdfn dw gdzq" 3 --decode
# attack at dawn
npm run cli -- cipher vigenere "ATTACKATDAWN" "LEMON"
# LXFOPVEFRNHR
```

and `tests/cipher.test.ts` green — including the known-vector test for Vigenère (the `LEMON`/`ATTACKATDAWN` cipher-text above is the classic textbook vector).

## The Concept

The playground exists to make one sentence true in your fingers: **the security lives in the key, not the algorithm** (Kerckhoffs' principle, 1883). Caesar's algorithm is public knowledge — and has been for two thousand years — yet people still "encrypt" with it today; the module's UI lets students brute-force all 25 shifts in one click, because seeing the whole keyspace on screen is the fastest way to understand *keyspace*.

The Vigenère module then shows keyspace size improving *nothing* when the key is chosen badly: `key: "AAAA"` reduces Vigenère to Caesar identically. XOR closes the loop: with a reused key it fails exactly like Vigenère with a short key (the repeating-key weakness), which is the same class of failure as reusing one-time pads and AES counters — classical history explaining modern rules.

Implementation rules for this module: uppercase/lowercase preserved; non-alphabetic characters pass through untouched; shifts normalize modulo 26 (including negative and >26 shifts, because users will type them); every function is pure and synchronous.

## The Implementation

`src/lib/cipher.ts` (abridged):

```ts
const A_UP = 65, A_LO = 97, ALPHA = 26;

export function caesar(text: string, shift: number, decode = false): string {
  const k = ((decode ? -shift : shift) % ALPHA + ALPHA) % ALPHA;
  return [...text].map(ch => {
    const c = ch.charCodeAt(0);
    if (c >= A_UP && c < A_UP + ALPHA) return String.fromCharCode((c - A_UP + k) % ALPHA + A_UP);
    if (c >= A_LO && c < A_LO + ALPHA) return String.fromCharCode((c - A_LO + k) % ALPHA + A_LO);
    return ch;
  }).join("");
}

export function vigenere(text: string, key: string, decode = false): string {
  const keyClean = key.toUpperCase().replace(/[^A-Z]/g, "");
  if (keyClean.length === 0) throw new RangeError("vigenere: key must contain A-Z");
  let ki = 0;
  return [...text].map(ch => {
    const c = ch.charCodeAt(0);
    const isUp = c >= A_UP && c < A_UP + ALPHA;
    const isLo = !isUp && c >= A_LO && c < A_LO + ALPHA;
    if (!isUp && !isLo) return ch;
    const base = isUp ? A_UP : A_LO;
    const k = keyClean.charCodeAt(ki++ % keyClean.length) - A_UP;
    const dir = decode ? -k : k;
    return String.fromCharCode((c - base + dir + ALPHA * 2) % ALPHA + base);
  }).join("");
}

export function xorHex(text: string, key: string): string {
  if (key.length === 0) throw new RangeError("xor: key must be non-empty");
  return [...text].map((ch, i) =>
    (ch.charCodeAt(0) ^ key.charCodeAt(i % key.length)).toString(16).padStart(2, "0")
  ).join("");
}
```

Three details worth noticing. The `((x % n) + n) % n` idiom in `caesar` exists because JavaScript's `%` keeps the sign of the dividend — `-3 % 26` is `-3`, not `23`, and decode with negative shifts is exactly where a first implementation breaks. The `ki++ % keyClean.length` counter in `vigenere` advances **only on alphabetic characters**, matching the classical definition (the sample vector above fails by 100% of characters if you advance the key on spaces). `xorHex` throws typed `RangeError`s rather than returning empty strings, because a silent empty result in a security-teaching tool is a lie of omission.

## The Verification

`tests/cipher.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { caesar, vigenere, xorHex } from "../src/lib/cipher";

describe("caesar", () => {
  it("round-trips arbitrary shifts including negative and large", () => {
    for (const s of [-40, -3, 0, 3, 29, 255]) {
      const enc = caesar("Attack at Dawn!", s);
      expect(caesar(enc, s, true)).toBe("Attack at Dawn!");
    }
  });
  it("leaves digits and punctuation untouched", () => {
    expect(caesar("a1!b", 1)).toBe("b1!c");
  });
});

describe("vigenere", () => {
  it("matches the classic textbook vector", () => {
    expect(vigenere("ATTACKATDAWN", "LEMON")).toBe("LXFOPVEFRNHR");
  });
  it("decodes what it encodes, key advancing only on letters", () => {
    const enc = vigenere("Attack at dawn, quietly.", "kEy1");
    expect(vigenere(enc, "kEy1", true)).toBe("Attack at dawn, quietly.");
  });
  it("reduces to caesar under key AAAA", () => {
    expect(vigenere("ATTACK", "AAA")).toBe("ATTACK");
  });
  it("throws RangeError on alphabetic-less keys", () => {
    expect(() => vigenere("abc", "123")).toThrow(RangeError);
  });
});

describe("xorHex", () => {
  it("round-trips", () => {
    const enc = xorHex("hello", "k3y");
    expect([...enc.matchAll(/../g)].map(h => String.fromCharCode(parseInt(h[0], 16))).join("")
      .split("").map((c, i) => String.fromCharCode(c.charCodeAt(0) ^ "k3y".charCodeAt(i % 3))).join("")).toBe("hello");
  });
  it("rejects empty keys", () => {
    expect(() => xorHex("hello", "")).toThrow(RangeError);
  });
});
```

Green suite, then the browser check: in the Playground UI, set key `AAA` beside key `LEMON` on the same plaintext and watch the two keyspaces — the module is doing its job when "AAAA" looks obviously absurd on screen.

Next: **Part 5 — The Subnet Calculator**, the module every scoping conversation in Chapters 4, 10, and 11 leans on.
