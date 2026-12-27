/* License: MIT — Ethical Hacking Academy / SecurityLab Console
 * Small typed guards shared by the CLI and web shells. Hand-rolled on purpose:
 * teaching guards IS the lesson, and the zero-runtime-dependency promise holds. */

export function isNonEmptyString(v: unknown, name: string): string {
  if (typeof v !== "string" || v.length === 0) {
    throw new RangeError(`${name} must be a non-empty string`);
  }
  return v;
}

export function clampInt(v: unknown, name: string, min: number, max: number): number {
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isInteger(n) || n < min || n > max) {
    throw new RangeError(`${name} must be an integer in [${min}, ${max}]`);
  }
  return n;
}

export function oneOf<T extends string>(v: string, allowed: readonly T[], name: string): T {
  const hit = allowed.find((a) => a === v);
  if (hit === undefined) {
    throw new RangeError(`${name} must be one of: ${allowed.join(", ")}`);
  }
  return hit;
}
