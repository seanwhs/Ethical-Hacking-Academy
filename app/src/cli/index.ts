/* License: MIT — Ethical Hacking Academy / SecurityLab Console
 * Dependency-free CLI. Guards run BEFORE dispatch; handlers receive values they
 * may trust by construction. Errors are data ({ code, message }) — process.exit
 * lives only in main(), which keeps the dispatcher unit-testable.
 * Exit codes: 0 verified output · 1 valid command, invalid domain input · 2 usage/guard error. */

import { hashHex } from "../lib/hash.js";
import { audit } from "../lib/entropy.js";
import { parseCidr, contains } from "../lib/subnet.js";
import { caesar, vigenere, xorHex } from "../lib/cipher.js";
import { parseLog, detectBruteForce, summarize } from "../lib/logparse.js";
import { oneOf, isNonEmptyString, clampInt } from "../lib/validate.js";
import { readFileSync } from "node:fs";
import { APP_VERSION } from "../lib/version.js";

export type CommandResult = { code: number; message?: string };

function usage(): string {
  return [
    `SecurityLab Console v${APP_VERSION} — FOSS security education labs (MIT)`,
    "usage: npm run cli -- <module> [args]",
    "  hash sha256|md5 <text>              digest of text",
    "  entropy <password>                  nominal bits, verdict, crack time, warnings",
    "  subnet <a.b.c.d[/p]>                network/broadcast/hosts (RFC 3021 aware)",
    "  subnet-contains <cidr> <ip>         membership check",
    "  cipher caesar <text> <shift> [--decode]",
    "  cipher vigenere <text> <key> [--decode]",
    "  cipher xor <text> <key>",
    "  log --file <path> --threshold N --window S   brute-force scan of auth.log",
    "  help",
  ].join("\n");
}

export async function runCommand(argv: string[]): Promise<CommandResult> {
  const mod = argv[0] ?? "help";
  const rest = argv.slice(1);
  try {
    switch (mod) {
      case "help":
      case "--help":
      case "-h": {
        console.log(usage());
        return { code: 0 };
      }
      case "hash": {
        const algo = oneOf(rest[0] ?? "", ["sha256", "md5"] as const, "algorithm");
        const input = isNonEmptyString(rest[1], "input");
        console.log(await hashHex(algo, input));
        return { code: 0 };
      }
      case "entropy": {
        const pw = isNonEmptyString(rest[0], "password");
        const a = audit(pw);
        console.log(`length=${a.length} pool=${a.pool} nominalBits=${a.bits.toFixed(1)} verdict=${a.verdict.label}`);
        console.log(`crackTime: ${a.crackTime}`);
        console.log(a.warning ? `patternWarning: ${a.warning} — effective strength lower than nominal` : "patternWarning: none");
        return { code: 0 };
      }
      case "subnet": {
        const info = parseCidr(rest[0] ?? "");
        if (!info) return { code: 1, message: "invalid CIDR (try 10.0.5.0/24)" };
        console.log(`network=${info.network} broadcast=${info.broadcast} mask=${info.mask} wildcard=${info.wildcard}`);
        console.log(`firstHost=${info.firstHost} lastHost=${info.lastHost} totalHosts=${info.totalHosts}`);
        return { code: 0 };
      }
      case "subnet-contains": {
        const info = parseCidr(rest[0] ?? "");
        if (!info) return { code: 1, message: "invalid CIDR" };
        const ip = rest[1] ?? "";
        if (ipToIntNull(ip)) return { code: 1, message: "invalid IP" };
        console.log(contains(info, ip) ? "true" : "false");
        return { code: 0 };
      }
      case "cipher": {
        const kind = oneOf(rest[0] ?? "", ["caesar", "vigenere", "xor"] as const, "cipher");
        const decode = rest.includes("--decode");
        const args = rest.slice(1).filter((a) => a !== "--decode");
        if (kind === "caesar") {
          const text = isNonEmptyString(args[0], "text");
          const shift = clampInt(args[1], "shift", -1000, 1000);
          console.log(caesar(text, shift, decode));
          return { code: 0 };
        }
        if (kind === "vigenere") {
          const text = isNonEmptyString(args[0], "text");
          const key = isNonEmptyString(args[1], "key");
          console.log(vigenere(text, key, decode));
          return { code: 0 };
        }
        const text = isNonEmptyString(args[0], "text");
        const key = isNonEmptyString(args[1], "key");
        console.log(xorHex(text, key));
        return { code: 0 };
      }
      case "log": {
        let file: string | undefined;
        let threshold = 5;
        let windowSeconds = 120;
        for (let i = 0; i < rest.length; i++) {
          if (rest[i] === "--file") file = rest[++i];
          else if (rest[i] === "--threshold") threshold = clampInt(rest[++i], "threshold", 1, 10000);
          else if (rest[i] === "--window") windowSeconds = clampInt(rest[++i], "window", 1, 86400);
        }
        if (!file) return { code: 2, message: "log requires --file <path>" };
        const text = readFileSync(file, "utf8");
        const report = parseLog(text);
        const suspects = detectBruteForce(report.events, { threshold, windowSeconds });
        const sum = summarize(report);
        console.log(`parsed ${sum.total} lines (${sum.accepted} accepted, ${sum.failed} failed, ${sum.skipped} skipped)`);
        console.log(`brute-force suspects: ${suspects.length}`);
        for (const s of suspects) {
          console.log(`  ${s.ip} — ${s.count} failures in <=${s.windowSeconds}s (threshold ${threshold} / window ${windowSeconds}s)`);
        }
        console.log(`summary: top-ip=${sum.topIp ?? "n/a"}`);
        return { code: 0 };
      }
      default:
        return { code: 2, message: usage() };
    }
  } catch (err) {
    return { code: 2, message: err instanceof Error ? err.message : String(err) };
  }
}

function ipToIntNull(ip: string): boolean {
  const parts = ip.split(".");
  if (parts.length !== 4) return true;
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p) || Number(p) > 255) return true;
  }
  return false;
}

const isCli = process.argv[1] !== undefined && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/").split("/").pop() ?? "___");
if (isCli) {
  const res = await runCommand(process.argv.slice(2));
  if (res.message !== undefined) console.error(res.message);
  process.exit(res.code);
}
