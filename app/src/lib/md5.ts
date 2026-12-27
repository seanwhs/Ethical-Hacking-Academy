/* License: MIT — Ethical Hacking Academy / SecurityLab Console
 * RFC 1321 MD5, dependency-free, for *education* only.
 * MD5 is cryptographically broken (collisions since 2004, practical chosen-prefix
 * collisions since ~2010). It ships here so students can read a real hash function
 * and verify RFC test vectors — never for security purposes.
 *
 * Implementation notes for readers:
 * - The 64-bit length field is
 *   little-endian and spans message words 14-15; the JS shift-mod-32 trap can
 *   corrupt it silently (see the padding code below).
 * - The G round function uses `<<<` style rotations; JS bitwise ops return SIGNED
 *   32-bit values, so every word is masked back with `>>> 0` semantics via `| 0`
 *   additions and `>>> 0` where unsigned comparisons matter.
 */

const S = [
  7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
  5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
  4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
  6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
];

/* RFC 1321 T table, HARDCODED on purpose (T[i] = floor(2^32 * |sin(i+1)|)).
 * Deriving it from Math.sin at runtime is engine-fragile: libm implementations
 * differ in the last ulps (V8 vs glibc disagree by 8 on T[15]), so a "portable"
 * formula silently produces per-platform digests. Pin the constants.
 * The JS shift-count-mod-32 padding trap is documented at the length push below. */
const K = [
  0xd76aa478, 0xe8c7b756, 0x242070db, 0xc1bdceee,
  0xf57c0faf, 0x4787c62a, 0xa8304613, 0xfd469501,
  0x698098d8, 0x8b44f7af, 0xffff5bb1, 0x895cd7be,
  0x6b901122, 0xfd987193, 0xa679438e, 0x49b40821,
  0xf61e2562, 0xc040b340, 0x265e5a51, 0xe9b6c7aa,
  0xd62f105d, 0x02441453, 0xd8a1e681, 0xe7d3fbc8,
  0x21e1cde6, 0xc33707d6, 0xf4d50d87, 0x455a14ed,
  0xa9e3e905, 0xfcefa3f8, 0x676f02d9, 0x8d2a4c8a,
  0xfffa3942, 0x8771f681, 0x6d9d6122, 0xfde5380c,
  0xa4beea44, 0x4bdecfa9, 0xf6bb4b60, 0xbebfbc70,
  0x289b7ec6, 0xeaa127fa, 0xd4ef3085, 0x04881d05,
  0xd9d4d039, 0xe6db99e5, 0x1fa27cf8, 0xc4ac5665,
  0xf4292244, 0x432aff97, 0xab9423a7, 0xfc93a039,
  0x655b59c3, 0x8f0ccc92, 0xffeff47d, 0x85845dd1,
  0x6fa87e4f, 0xfe2ce6e0, 0xa3014314, 0x4e0811a1,
  0xf7537e82, 0xbd3af235, 0x2ad7d2bb, 0xeb86d391,
];

const rotl = (x: number, c: number): number => ((x << c) | (x >>> (32 - c))) >>> 0;

export function md5Hex(input: string): string {
  // UTF-8 encode
  const bytes: number[] = [...new TextEncoder().encode(input)];

  // pad: 0x80, zeros, then 8-byte little-endian bit length
  // TRAP: JS shift counts are mod 32 — `bitLen >>> 32` === `bitLen >>> 0`,
  // so an unguarded `bitLen >>> (8 * i)` loop writes the low length byte into
  // BOTH message words 14 and 15. Empty input (bitLen = 0) hides the bug
  // completely. Guard the high word explicitly.
  const bitLen = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  for (let i = 0; i < 8; i++) {
    bytes.push(i < 4 ? (bitLen >>> (8 * i)) & 0xff : 0);
  }

  let a0 = 0x67452301;
  let b0 = 0xefcdab89;
  let c0 = 0x98badcfe;
  let d0 = 0x10325476;

  const words = new Uint32Array(16);
  for (let off = 0; off < bytes.length; off += 64) {
    for (let i = 0; i < 16; i++) {
      const j = off + i * 4;
      // little-endian word assembly
      words[i] = ((bytes[j] ?? 0) | ((bytes[j + 1] ?? 0) << 8) | ((bytes[j + 2] ?? 0) << 16) | ((bytes[j + 3] ?? 0) << 24)) >>> 0;
    }
    let A = a0, B = b0, C = c0, D = d0;
    for (let i = 0; i < 64; i++) {
      let F: number;
      let g: number;
      if (i < 16) { F = (B & C) | (~B & D); g = i; }
      else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
      else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
      else { F = C ^ (B | ~D); g = (7 * i) % 16; }
      F = (F + A + (K[i] ?? 0) + (words[g] ?? 0)) | 0;
      A = D;
      D = C;
      C = B;
      B = (B + rotl(F, S[i] ?? 0)) | 0;
    }
    a0 = (a0 + A) | 0;
    b0 = (b0 + B) | 0;
    c0 = (c0 + C) | 0;
    d0 = (d0 + D) | 0;
  }

  const out = new Uint8Array(16);
  const regs = [a0, b0, c0, d0];
  for (let r = 0; r < 4; r++) {
    const v = regs[r] ?? 0;
    out[r * 4] = v & 0xff;
    out[r * 4 + 1] = (v >>> 8) & 0xff;
    out[r * 4 + 2] = (v >>> 16) & 0xff;
    out[r * 4 + 3] = (v >>> 24) & 0xff;
  }
  return [...out].map((b) => b.toString(16).padStart(2, "0")).join("");
}
