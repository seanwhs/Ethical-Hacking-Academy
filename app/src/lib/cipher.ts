/* License: MIT — Ethical Hacking Academy / SecurityLab Console
 * Classical ciphers for education. Kerckhoffs' principle is the module's point:
 * the algorithm is public; the key is everything. All functions are pure. */

const A_UP = 65;
const A_LO = 97;
const ALPHA = 26;

export function caesar(text: string, shift: number, decode = false): string {
  const k = (((decode ? -shift : shift) % ALPHA) + ALPHA) % ALPHA;
  let out = "";
  for (const ch of text) {
    const c = ch.charCodeAt(0);
    if (c >= A_UP && c < A_UP + ALPHA) out += String.fromCharCode(((c - A_UP + k) % ALPHA) + A_UP);
    else if (c >= A_LO && c < A_LO + ALPHA) out += String.fromCharCode(((c - A_LO + k) % ALPHA) + A_LO);
    else out += ch;
  }
  return out;
}

export function vigenere(text: string, key: string, decode = false): string {
  const keyClean = key.toUpperCase().replace(/[^A-Z]/g, "");
  if (keyClean.length === 0) throw new RangeError("vigenere: key must contain A-Z");
  let ki = 0;
  let out = "";
  for (const ch of text) {
    const c = ch.charCodeAt(0);
    const isUp = c >= A_UP && c < A_UP + ALPHA;
    const isLo = !isUp && c >= A_LO && c < A_LO + ALPHA;
    if (!isUp && !isLo) {
      out += ch;
      continue;
    }
    const base = isUp ? A_UP : A_LO;
    // key advances ONLY on alphabetic characters (classical definition)
    const k = keyClean.charCodeAt(ki++ % keyClean.length) - A_UP;
    const dir = decode ? -k : k;
    out += String.fromCharCode(((c - base + dir + ALPHA * 2) % ALPHA) + base);
  }
  return out;
}

/** XOR demo: repeated-key XOR fails exactly like short-key Vigenere. */
export function xorHex(text: string, key: string): string {
  if (key.length === 0) throw new RangeError("xor: key must be non-empty");
  const bytes = new TextEncoder().encode(text);
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    const b = (bytes[i] ?? 0) ^ (key.charCodeAt(i % key.length) & 0xff);
    out += b.toString(16).padStart(2, "0");
  }
  return out;
}

export function xorDecode(hex: string, key: string): string {
  if (key.length === 0) throw new RangeError("xor: key must be non-empty");
  if (!/^[0-9a-f]*$/.test(hex)) throw new RangeError("xor: hex input required");
  const out: number[] = [];
  for (let i = 0; i + 1 < hex.length; i += 2) {
    const b = parseInt(hex.slice(i, i + 2), 16) ^ (key.charCodeAt((i / 2) % key.length) & 0xff);
    out.push(b);
  }
  return new TextDecoder().decode(new Uint8Array(out));
}
