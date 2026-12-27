import { describe, expect, it } from "vitest";
import { sha256Hex } from "../src/lib/hash";
import { md5Hex } from "../src/lib/md5";

describe("sha256Hex", () => {
  it("matches the standard test vectors", async () => {
    expect(await sha256Hex("")).toBe(
      "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    );
    expect(await sha256Hex("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
    );
  });
  it("avalanche: one character changes the digest completely", async () => {
    expect(await sha256Hex("abc")).not.toBe(await sha256Hex("abd"));
  });
  it("determines identical digests for identical input (determinism)", async () => {
    expect(await sha256Hex("SecurityLab")).toBe(await sha256Hex("SecurityLab"));
  });
});

describe("md5Hex", () => {
  it("matches RFC 1321 vectors", () => {
    expect(md5Hex("")).toBe("d41d8cd98f00b204e9800998ecf8427e");
    expect(md5Hex("abc")).toBe("900150983cd24fb0d6963f7d28e17f72");
    expect(md5Hex("message digest")).toBe("f96b697d7cb7938d525a2f31aaf161d0");
    expect(md5Hex("abcdefghijklmnopqrstuvwxyz")).toBe("c3fcd3d76192e4007dfb496cca67e13b");
    expect(
      md5Hex("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789")
    ).toBe("d174ab98d277d9f5a5611c2c9f419d9f");
  });
  it("handles the padding boundary lengths", () => {
    for (const n of [0, 55, 56, 63, 64, 119, 120]) {
      const s = "x".repeat(n);
      expect(md5Hex(md5Hex(s))).toMatch(/^[0-9a-f]{32}$/);
    }
  });
});
