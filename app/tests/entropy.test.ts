import { describe, expect, it } from "vitest";
import { charsetPool, entropyBits, patternWarning, verdict, crackTimeLabel, crackTimeLabelWithRate, audit } from "../src/lib/entropy";

describe("charsetPool", () => {
  it("detects alphabet pools", () => {
    expect(charsetPool("abcdef")).toBe(26);
    expect(charsetPool("abcdefA")).toBe(52);
    expect(charsetPool("a1B2c3")).toBe(62);
    expect(charsetPool("a1B2!")).toBe(95);
    expect(charsetPool("")).toBe(0);
  });
});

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
    expect(patternWarning("aaa111!!")).toContain("repeated");
    expect(patternWarning("tide-cellar-vendor-mint")).toBeNull();
  });
  it("flags dictionary words", () => {
    expect(patternWarning("password")).toContain("dictionary");
  });
});

describe("verdict", () => {
  it("bands conservatively", () => {
    expect(verdict(entropyBits("abc123")).label).toBe("weak");
    expect(verdict(entropyBits("abcdefgh")).label).toBe("moderate");
    expect(verdict(entropyBits("abcdefghijklm")).label).toBe("strong-ish");
    expect(verdict(entropyBits("tide-cellar-vendor-mint")).label).toBe("strong");
    expect(verdict(35).label).toBe("weak");
    expect(verdict(36).label).toBe("moderate");
    expect(verdict(60).label).toBe("strong-ish");
    expect(verdict(76).label).toBe("strong");
  });
});

describe("crackTimeLabel", () => {
  it("climbs the ladder with bits", () => {
    expect(crackTimeLabel(1)).toBe("instant");
    expect(crackTimeLabel(40)).toContain("seconds");
    expect(crackTimeLabel(48)).toContain("minutes");
    expect(crackTimeLabel(52)).toContain("hours");
    expect(crackTimeLabel(62)).toContain("days");
    expect(crackTimeLabel(90)).toContain("years");
    expect(crackTimeLabel(200)).toContain("beyond geological time");
  });
});

describe("audit", () => {
  it("combines length, pool, bits, verdict, crack time and warning", () => {
    const r = audit("password");
    expect(r.length).toBe(8);
    expect(r.pool).toBe(26);
    expect(r.bits).toBeCloseTo(8 * Math.log2(26), 5);
    expect(r.verdict.label).toBe("moderate");
    expect(r.crackTime).toContain("single GPU class");
    expect(r.warning).toBe("dictionary word");
  });
});

describe("crack time rates and large bands", () => {
  it("names a custom guess rate", () => {
    expect(crackTimeLabelWithRate(40, 1e3)).toContain("1e+3 guesses/s");
  });
  it("uses million and billion years", () => {
    expect(crackTimeLabel(85)).toContain("million years");
    expect(crackTimeLabel(95)).toContain("billion years");
  });
});
