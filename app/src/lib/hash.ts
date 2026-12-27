/* License: MIT — Ethical Hacking Academy / SecurityLab Console
 * SHA-256 via WebCrypto (identical API in Node 22 and browsers). */

export type HashAlgo = "sha256" | "md5";

/** SHA-256 hex digest of the UTF-8 encoding of `input`. */
export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Dispatch on the algorithm; MD5 is pure-TS (WebCrypto intentionally omits it). */
export function hashHex(algo: HashAlgo, input: string): Promise<string> {
  return algo === "sha256" ? sha256Hex(input) : Promise.resolve(md5Hex(input));
}

import { md5Hex } from "./md5.js";
