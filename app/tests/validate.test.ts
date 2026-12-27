import { describe, expect, it } from "vitest";
import { isNonEmptyString, clampInt, oneOf } from "../src/lib/validate";

describe("isNonEmptyString", () => {
  it("passes strings through and throws RangeError otherwise", () => {
    expect(isNonEmptyString("abc", "x")).toBe("abc");
    expect(() => isNonEmptyString("", "x")).toThrow(RangeError);
    expect(() => isNonEmptyString(undefined, "x")).toThrow(RangeError);
    expect(() => isNonEmptyString(42, "x")).toThrow(RangeError);
  });
});

describe("clampInt", () => {
  it("accepts numeric strings and numbers within range", () => {
    expect(clampInt("5", "n", 1, 10)).toBe(5);
    expect(clampInt(7, "n", 1, 10)).toBe(7);
  });
  it("rejects non-integers and out-of-range values", () => {
    expect(() => clampInt("3.5", "n", 1, 10)).toThrow(RangeError);
    expect(() => clampInt(0, "n", 1, 10)).toThrow(RangeError);
    expect(() => clampInt("abc", "n", 1, 10)).toThrow(RangeError);
  });
});

describe("oneOf", () => {
  it("narrows to the literal union", () => {
    const allowed = ["sha256", "md5"] as const;
    expect(oneOf("md5", allowed, "algo")).toBe("md5");
    expect(() => oneOf("sha1", allowed, "algo")).toThrow(/must be one of: sha256, md5/);
  });
});
