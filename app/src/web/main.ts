/* License: MIT — Ethical Hacking Academy / SecurityLab Console
 * Browser shell: DOM wiring for the five modules. Pure lib functions do the
 * work; this file only reads inputs, renders outputs, and keeps the reset
 * contract with the portal (postMessage securitylab:reset). */

import { sha256Hex } from "../lib/hash.js";
import { md5Hex } from "../lib/md5.js";
import { audit } from "../lib/entropy.js";
import { caesar, vigenere, xorHex, xorDecode } from "../lib/cipher.js";
import { parseCidr, contains } from "../lib/subnet.js";
import { parseLog, detectBruteForce, summarize } from "../lib/logparse.js";
import { detectStore } from "./storage.js";

const store = detectStore();
const resetHooks: Array<() => void> = [];

function $(id: string): HTMLElement {
  const el = document.getElementById(id);
  if (!el) throw new Error(`missing #${id}`);
  return el;
}

function out(id: string, text: string): void {
  $(id).textContent = text;
}

// ── Hash Lab ─────────────────────────────────────────────────────────────
async function runHash(): Promise<void> {
  const text = ($("hash-input") as HTMLInputElement).value;
  const [sha, md5] = await Promise.all([sha256Hex(text), Promise.resolve(md5Hex(text))]);
  out("hash-sha256", sha || "—");
  out("hash-md5", md5 || "—");
  if (text.length >= 1) {
    const flipped = (text.slice(0, -1) + String.fromCharCode(text.charCodeAt(text.length - 1) + 1));
    const other = await sha256Hex(flipped);
    let diff = 0;
    for (let i = 0; i < 64; i++) if (sha[i] !== other[i]) diff++;
    out("hash-avalanche", `${diff}/64 hex digits differ after a one-character change (avalanche)`);
  } else {
    out("hash-avalanche", "type a character to see the avalanche effect");
  }
}
resetHooks.push(() => {
  ($("hash-input") as HTMLInputElement).value = "";
  out("hash-sha256", "—");
  out("hash-md5", "—");
  out("hash-avalanche", "—");
});

// ── Entropy Auditor ──────────────────────────────────────────────────────
function runEntropy(): void {
  const pw = ($("entropy-input") as HTMLInputElement).value;
  const a = audit(pw);
  out("entropy-bits", pw ? `${a.bits.toFixed(1)} bits (pool ${a.pool}, length ${a.length})` : "—");
  out("entropy-verdict", pw ? `${a.verdict.label} — offline crack estimate: ${a.crackTime}` : "—");
  out("entropy-warning", a.warning ? `pattern warning: ${a.warning} — effective strength lower than nominal` : pw ? "no human-pattern detected" : "—");
}
resetHooks.push(() => {
  ($("entropy-input") as HTMLInputElement).value = "";
  out("entropy-bits", "—");
  out("entropy-verdict", "—");
  out("entropy-warning", "—");
});

// ── Cipher Playground ────────────────────────────────────────────────────
function runCipher(): void {
  const kind = ($("cipher-kind") as HTMLSelectElement).value;
  const text = ($("cipher-input") as HTMLInputElement).value;
  const key = ($("cipher-key") as HTMLInputElement).value;
  try {
    let result: string;
    if (kind === "caesar") {
      const shift = Number(($("cipher-shift") as HTMLInputElement).value) || 3;
      result = caesar(text, shift, ($("cipher-decode") as HTMLInputElement).checked);
    } else if (kind === "vigenere") {
      result = vigenere(text, key, ($("cipher-decode") as HTMLInputElement).checked);
    } else {
      result = ($("cipher-decode") as HTMLInputElement).checked ? xorDecode(text, key) : xorHex(text, key);
    }
    out("cipher-output", result || "—");
  } catch (err) {
    out("cipher-output", err instanceof Error ? err.message : String(err));
  }
}
resetHooks.push(() => {
  ($("cipher-input") as HTMLInputElement).value = "";
  ($("cipher-key") as HTMLInputElement).value = "";
  ($("cipher-shift") as HTMLInputElement).value = "3";
  ($("cipher-decode") as HTMLInputElement).checked = false;
  out("cipher-output", "—");
});

// ── Subnet Calculator ────────────────────────────────────────────────────
function runSubnet(): void {
  const raw = ($("subnet-input") as HTMLInputElement).value.trim();
  const probe = ($("subnet-probe") as HTMLInputElement).value.trim();
  const info = parseCidr(raw);
  if (!info) {
    out("subnet-output", "invalid CIDR — try 10.0.5.0/24");
    return;
  }
  const membership = probe ? (contains(info, probe) ? `${probe} is INSIDE` : `${probe} is outside`) : "";
  out(
    "subnet-output",
    [
      `network=${info.network} broadcast=${info.broadcast} mask=${info.mask} wildcard=${info.wildcard}`,
      `firstHost=${info.firstHost} lastHost=${info.lastHost} totalHosts=${info.totalHosts}`,
      membership,
    ].filter(Boolean).join("\n")
  );
}
resetHooks.push(() => {
  ($("subnet-input") as HTMLInputElement).value = "";
  ($("subnet-probe") as HTMLInputElement).value = "";
  out("subnet-output", "—");
});

// ── Log Analyzer ─────────────────────────────────────────────────────────
function runLog(): void {
  const text = ($("log-input") as HTMLTextAreaElement).value;
  const threshold = Number(($("log-threshold") as HTMLInputElement).value) || 5;
  const windowSeconds = Number(($("log-window") as HTMLInputElement).value) || 120;
  const report = parseLog(text);
  const suspects = detectBruteForce(report.events, { threshold, windowSeconds });
  const sum = summarize(report);
  out(
    "log-output",
    [
      `parsed ${sum.total} lines — ${sum.accepted} accepted, ${sum.failed} failed, ${sum.skipped} skipped (skipped lines are counted, not silently dropped)`,
      `brute-force suspects (threshold ${threshold} / window ${windowSeconds}s): ${suspects.length}`,
      ...suspects.map((s) => `  ${s.ip} — ${s.count} failures within window`),
    ].join("\n")
  );
}
resetHooks.push(() => {
  ($("log-input") as HTMLTextAreaElement).value = "";
  out("log-output", "—");
});

// ── Wire up ──────────────────────────────────────────────────────────────
function bindClick(btn: string, fn: () => void | Promise<void>): void {
  $(btn).addEventListener("click", () => void fn());
}

export function boot(): void {
  bindClick("hash-run", runHash);
  bindClick("entropy-run", runEntropy);
  bindClick("cipher-run", runCipher);
  bindClick("subnet-run", runSubnet);
  bindClick("log-run", runLog);

  if (!store.persistent) {
    const banner = $("sandbox-banner");
    if (banner) banner.style.display = "block";
  }

  // Reset contract with the portal (tutorials part-09)
  window.addEventListener("message", (ev) => {
    if (ev.data && typeof ev.data === "object" && (ev.data as { type?: string }).type === "securitylab:reset") {
      store.clear();
      for (const fn of resetHooks) fn();
    }
  });
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", boot);
}
