import { describe, expect, it } from "vitest";
import { caesar, vigenere, xorHex, xorDecode } from "../src/lib/cipher";

describe("caesar", () => {
  it("round-trips arbitrary shifts including negative and large", () => {
    for (const s of [-40, -3, 0, 3, 29, 255]) {
      const enc = caesar("Attack at Dawn!", s);
      expect(caesar(enc, s, true)).toBe("Attack at Dawn!");
    }
  });
  it("encodes the classic example", () => {
    expect(caesar("attack at dawn", 3)).toBe("dwwdfn dw gdzq");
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
  it("reduces to identity under key AAAA", () => {
    expect(vigenere("ATTACK", "AAA")).toBe("ATTACK");
  });
  it("throws RangeError on alphabetic-less keys", () => {
    expect(() => vigenere("abc", "123")).toThrow(RangeError);
    expect(() => vigenere("abc", "")).toThrow(RangeError);
  });
});

describe("xorHex", () => {
  it("round-trips via xorDecode", () => {
    expect(xorDecode(xorHex("hello", "k3y"), "k3y")).toBe("hello");
    expect(xorDecode(xorHex("Security Lab 中文", "k"), "k")).toBe("Security Lab 中文");
  });
  it("rejects empty keys and bad hex", () => {
    expect(() => xorHex("hello", "")).toThrow(RangeError);
    expect(() => xorDecode("zz", "k")).toThrow(RangeError);
  });
});
