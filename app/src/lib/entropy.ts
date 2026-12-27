/* License: MIT — Ethical Hacking Academy / SecurityLab Console
 * Password entropy arithmetic with honest, named assumptions.
 * Nominal bits = L x log2(N) measure the space of uniform random choices over the
 * detected charset. Human-pattern passwords are NOT uniform — the patternWarning()
 * flag says so instead of letting nominal numbers inflate confidence. */

export function charsetPool(pw: string): number {
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[0-9]/.test(pw)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(pw)) pool += 33; // printable ASCII symbols
  return pool;
}

export function entropyBits(pw: string): number {
  const n = charsetPool(pw);
  if (n === 0 || pw.length === 0) return 0;
  return pw.length * Math.log2(n);
}

export type VerdictLabel = "weak" | "moderate" | "strong-ish" | "strong";

export interface Verdict {
  label: VerdictLabel;
  bits: number;
}

/** Conservative bands: <36 weak, 36–59 moderate, 60–75 strong-ish, >=76 strong. */
export function verdict(bits: number): Verdict {
  const label: VerdictLabel =
    bits < 36 ? "weak" : bits < 60 ? "moderate" : bits < 76 ? "strong-ish" : "strong";
  return { label, bits };
}

/**
 * Human-readable crack-time ladder. `gps` = attacker guesses per second; the rate
 * is part of the label because a number without its machine is a rumor.
 * Default 1e11 ~= single high-end GPU class offline guessing.
 */
export function crackTimeLabel(bits: number, gps = 1e11): string {
  const seconds = Math.pow(2, bits - 1) / gps;
  if (seconds < 1) return "instant";
  if (seconds < 60) return `${seconds.toFixed(0)} seconds`;
  const minutes = seconds / 60;
  if (minutes < 60) return `${minutes.toFixed(0)} minutes`;
  const hours = minutes / 60;
  if (hours < 24) return `${hours.toFixed(0)} hours`;
  const days = hours / 24;
  if (days < 365) return `${days.toFixed(0)} days`;
  const years = days / 365;
  if (years < 1e6) return `${Math.round(years).toLocaleString("en-US")} years`;
  if (years < 1e9) return `${(years / 1e6).toPrecision(2)} million years`;
  if (years < 1e12) return `${(years / 1e9).toPrecision(2)} billion years`;
  return "beyond geological time";
}

export function crackTimeLabelWithRate(bits: number, gps = 1e11): string {
  const rateLabel =
    gps === 1e11 ? "single GPU class" : `${gps.toExponential(0)} guesses/s`;
  return `${crackTimeLabel(bits, gps)} at ${rateLabel}`;
}

/** Returns a short reason string when the password looks human-patterned. */
export function patternWarning(pw: string): string | null {
  if (/\b(password|qwerty|admin|letmein|welcome)\b/i.test(pw)) return "dictionary word";
  if (/(19|20)\d{2}[!@#$]?$/.test(pw)) return "year suffix";
  if (/(.)\1\1/.test(pw)) return "repeated character run";
  const deLeet = pw.replace(/@/g, "a").replace(/3/g, "e").replace(/\$/g, "s").replace(/0/g, "o");
  if (/^[A-Z][a-z]+\d{0,4}[!@#$]?$/.test(pw) || /^[A-Z][a-z]+\d{0,4}[!@#$]?$/.test(deLeet)) {
    return "human-pattern (word+digits+symbol)";
  }
  if (/^(?=.*[a-z])(?=.*\d)[a-z]+\d+$/i.test(pw)) return "human-pattern (word+digits)";
  return null;
}

export interface AuditResult {
  length: number;
  pool: number;
  bits: number;
  verdict: Verdict;
  crackTime: string;
  warning: string | null;
}

export function audit(pw: string): AuditResult {
  const bits = entropyBits(pw);
  return {
    length: pw.length,
    pool: charsetPool(pw),
    bits,
    verdict: verdict(bits),
    crackTime: crackTimeLabelWithRate(bits),
    warning: patternWarning(pw),
  };
}
