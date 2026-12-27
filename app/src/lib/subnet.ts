/* License: MIT — Ethical Hacking Academy / SecurityLab Console
 * IPv4/CIDR math for scoping and segmentation conversations.
 * Parsing discipline: validate → typed value, or explicit null. Never throw for
 * bad input — bad input is a result, not an exception. */

export interface SubnetInfo {
  ip: string;
  prefix: number;
  network: string;
  broadcast: string;
  mask: string;
  wildcard: string;
  firstHost: string;
  lastHost: string;
  totalHosts: number;
}

export const u32 = (n: number): number => n >>> 0;

export const ipToStr = (n: number): string =>
  [24, 16, 8, 0]
    .map((s) => (u32(n) >>> s) & 0xff)
    .join(".");

export function ipToInt(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  let n = 0;
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) return null;
    if (p.length > 1 && p.startsWith("0")) return null; // no octal-looking octets
    const v = Number(p);
    if (v > 255) return null;
    n = ((n << 8) | v) >>> 0;
  }
  return n;
}

export function maskToInt(prefix: number): number {
  if (prefix <= 0) return 0;
  if (prefix >= 32) return 0xffffffff;
  return u32(0xffffffff << (32 - prefix));
}

export function parseCidr(input: string): SubnetInfo | null {
  const m = input.match(/^(\d{1,3}(?:\.\d{1,3}){3})(?:\/(\d{1,2}))?$/);
  if (!m || m[1] === undefined) return null;
  const ip = ipToInt(m[1]);
  const prefix = m[2] === undefined ? 24 : Number(m[2]);
  if (ip === null || prefix > 32) return null;
  const maskInt = maskToInt(prefix);
  const network = u32(ip & maskInt);
  const broadcast = u32(network | (~maskInt >>> 0));
  // RFC 3021: /31 point-to-point has 2 usable; /32 is one host.
  const totalHosts = prefix >= 32 ? 1 : prefix === 31 ? 2 : Math.pow(2, 32 - prefix) - 2;
  const firstHost = prefix >= 31 ? ipToStr(network) : ipToStr(network + 1);
  const lastHost = prefix >= 31 ? ipToStr(broadcast) : ipToStr(broadcast - 1);
  return {
    ip: ipToStr(ip),
    prefix,
    network: ipToStr(network),
    broadcast: ipToStr(broadcast),
    mask: ipToStr(maskInt),
    wildcard: ipToStr(u32(~maskInt >>> 0)),
    firstHost,
    lastHost,
    totalHosts,
  };
}

export function contains(info: SubnetInfo, candidate: string): boolean {
  const c = ipToInt(candidate);
  if (c === null) return false;
  const maskInt = maskToInt(info.prefix);
  const net = ipToInt(info.network) ?? 0;
  return u32(c & maskInt) === u32(net & maskInt);
}
