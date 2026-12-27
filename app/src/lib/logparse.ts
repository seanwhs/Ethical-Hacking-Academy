/* License: MIT — Ethical Hacking Academy / SecurityLab Console
 * Debian-style auth.log parsing + brute-force detection.
 * Parse, don't regex-guess: one line in, one typed event out, null for anything
 * that does not match the grammar — and skipped lines are COUNTED, not dropped.
 *
 * Detection = threshold x window x honest aggregation: only FAILED attempts are
 * counted, the window is SLIDING (not bucketed), and successful logins reset
 * nothing (an attacker who finally succeeds is more interesting, not less). */

export interface AuthEvent {
  ts: number; // epoch seconds
  kind: "accepted" | "failed";
  user: string;
  ip: string;
}

export interface ParseReport {
  events: AuthEvent[];
  skipped: number;
  total: number;
}

const MONTHS: Record<string, number> = {
  Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
  Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
};

const LINE =
  /^(\w{3})\s+(\d{1,2})\s+(\d{2}):(\d{2}):(\d{2})\s+(\S+)\s+sshd\[\d+\]:\s+(Failed|Accepted) (?:password|publickey) for (?:invalid user )?(\S+) from (\d{1,3}(?:\.\d{1,3}){3})/;

export function parseAuthLine(line: string, year = new Date().getFullYear()): AuthEvent | null {
  const m = LINE.exec(line);
  if (!m) return null;
  const mon = MONTHS[m[1] ?? ""];
  if (mon === undefined) return null;
  const day = Number(m[2]);
  const hh = Number(m[3]);
  const mm = Number(m[4]);
  const ss = Number(m[5]);
  if (day < 1 || day > 31) return null;
  const ms = Date.UTC(year, mon, day, hh, mm, ss);
  const d = new Date(ms);
  // reject calendar-invalid dates (Feb 30 rolls over silently otherwise)
  if (d.getUTCMonth() !== mon || d.getUTCDate() !== day) return null;
  const kind = m[7] === "Failed" ? "failed" : "accepted";
  return { ts: Math.floor(ms / 1000), kind, user: m[8] ?? "", ip: m[9] ?? "" };
}

export function parseLog(text: string, year?: number): ParseReport {
  const lines = text.split(/\r?\n/);
  const events: AuthEvent[] = [];
  let skipped = 0;
  let total = 0;
  for (const line of lines) {
    if (line.trim() === "") continue;
    total++;
    const ev = parseAuthLine(line, year);
    if (ev === null) skipped++;
    else events.push(ev);
  }
  return { events, skipped, total };
}

export interface BruteForceFinding {
  ip: string;
  count: number;
  windowSeconds: number;
}

export function detectBruteForce(
  events: AuthEvent[],
  opts: { threshold: number; windowSeconds: number }
): BruteForceFinding[] {
  const byIp = new Map<string, number[]>();
  for (const e of events) {
    if (e.kind !== "failed") continue;
    const list = byIp.get(e.ip) ?? [];
    list.push(e.ts);
    byIp.set(e.ip, list);
  }
  const findings: BruteForceFinding[] = [];
  for (const [ip, stamps] of byIp) {
    stamps.sort((a, b) => a - b);
    let best = 0;
    for (let i = 0, j = 0; i < stamps.length; i++) {
      while ((stamps[i] ?? 0) - (stamps[j] ?? 0) > opts.windowSeconds) j++;
      best = Math.max(best, i - j + 1);
    }
    if (best >= opts.threshold) {
      findings.push({ ip, count: best, windowSeconds: opts.windowSeconds });
    }
  }
  return findings.sort((a, b) => b.count - a.count);
}

export interface LogSummary {
  total: number;
  skipped: number;
  accepted: number;
  failed: number;
  topIp: string | null;
}

export function summarize(report: ParseReport): LogSummary {
  let accepted = 0;
  let failed = 0;
  const ips = new Map<string, number>();
  for (const e of report.events) {
    if (e.kind === "accepted") accepted++;
    else failed++;
    ips.set(e.ip, (ips.get(e.ip) ?? 0) + 1);
  }
  let topIp: string | null = null;
  let top = 0;
  for (const [ip, n] of ips) {
    if (n > top) {
      top = n;
      topIp = ip;
    }
  }
  return { total: report.total, skipped: report.skipped, accepted, failed, topIp };
}
