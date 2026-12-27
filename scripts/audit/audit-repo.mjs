#!/usr/bin/env node
/* License: MIT — Ethical Hacking Academy audit suite.
 * Runnable locally (`node scripts/audit/audit-repo.mjs`) and in CI.
 * Gates: FOSS/license artifacts, artifact hygiene, portal TS/TSX purity,
 * quiz bank schema, embedded-app relative assets + size budget, manifest,
 * lockfile parity presence, no scraper debris, no TODO/stub markers. */

import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let failures = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
  if (!ok) failures++;
};

// 1. FOSS & license artifacts
check("LICENSE exists", existsSync(join(root, "LICENSE")));
check("THIRD_PARTY_NOTICES.md exists", existsSync(join(root, "THIRD_PARTY_NOTICES.md")));
check("attributions manifest exists", existsSync(join(root, "website/public/content/attributions.json")));
for (const p of ["app/package-lock.json", "website/package-lock.json"]) {
  check(`lockfile present: ${p}`, existsSync(join(root, p)));
}

// 2. artifact & hygiene audit
const banned = ["hts-cache", "hts-log.txt", ".whtt", "cdn-cgi"];
const walk = (dir, fn) => {
  if (!existsSync(dir)) return;
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (f === "node_modules" || f === "dist" || f === ".git") continue;
    if (statSync(p).isDirectory()) walk(p, fn);
    else fn(p);
  }
};
const bannedHits = [];
const stubHits = [];
walk(root, (p) => {
  for (const b of banned) if (p.includes(b)) bannedHits.push(p);
  const ext = extname(p);
  if ([".ts", ".tsx", ".mjs", ".md", ".json"].includes(ext) && !p.includes("node_modules") && !p.includes("audit-repo.mjs") && !p.endsWith("README.md")) {
    try {
      const src = readFileSync(p, "utf8");
      if (/\bTODO\b|FIXME: |placeholder-stub|\bXXX\b/.test(src) && !p.includes("THIRD_PARTY")) stubHits.push(p);
    } catch { /* binary */ }
  }
});
check("no scraper debris (hts-cache, hts-log, .whtt, cdn-cgi)", bannedHits.length === 0, bannedHits.join(", "));
check("no TODO/stub markers in sources", stubHits.length === 0, stubHits.join(", "));

// 3. website/src is TS/TSX only (no plain HTML/JS portal clones)
const srcDir = join(root, "website", "src");
const srcFiles = [];
walk(srcDir, (p) => srcFiles.push(p));
const nonTs = srcFiles.filter((p) => ![".ts", ".tsx", ".css"].includes(extname(p)));
check("website/src contains only .ts/.tsx/.css", nonTs.length === 0, nonTs.join(", "));
check("website/src has TS/TSX files", srcFiles.some((p) => extname(p) === ".tsx" || extname(p) === ".ts"));

// 4. quiz bank schema: every item has answer + rationale
try {
  const bank = JSON.parse(readFileSync(join(root, "website/public/content/quizzes.json"), "utf8"));
  const items = bank.items ?? [];
  const bad = items.filter((q) => typeof q.answerIndex !== "number" || !q.options?.[q.answerIndex] || !q.rationale || q.rationale.length < 10);
  check(`quiz bank schema (${items.length} items, answer + rationale)`, items.length >= 20 && bad.length === 0, bad.map((b) => b.id).join(", "));
} catch (e) {
  check("quiz bank schema readable", false, String(e));
}

// 5. embedded app: relative assets + size budget (≤ 2 MB)
const appIndex = join(root, "website/public/app/index.html");
if (existsSync(appIndex)) {
  const html = readFileSync(appIndex, "utf8");
  check("embedded app uses relative asset paths (no leading-/ leaks)", !/(src|href)="\/(?!\/)/.test(html));
  let total = 0;
  walk(join(root, "website/public/app"), (p) => { total += statSync(p).size; });
  check("embedded app size budget ≤ 2 MB", total <= 2 * 1024 * 1024, `${(total / 1024).toFixed(0)} KB`);
} else {
  check("embedded app bundle present (run: cd app && npm run build)", false);
}

// 6. manifest sanity
try {
  const m = JSON.parse(readFileSync(join(root, "website/public/content/manifest.json"), "utf8"));
  const docCount = m.collections.reduce((n, c) => n + c.docs.length, 0);
  check(`content manifest has ${docCount} docs across ${m.collections.length} collections`, docCount >= 20);
  check(`downloads listed: ${m.downloads.length}`, m.downloads.length >= 6);
} catch (e) {
  check("content manifest readable", false, String(e));
}

// 7. required docs
for (const f of ["README.md", "website/README.md", ".github/workflows/deploy-pages.yml"]) {
  check(`required file: ${f}`, existsSync(join(root, f)));
}

console.log(failures === 0 ? "\nALL AUDIT CHECKS PASSED" : `\n${failures} AUDIT CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
