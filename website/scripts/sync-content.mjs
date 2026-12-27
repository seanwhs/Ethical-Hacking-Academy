#!/usr/bin/env node
/* License: MIT — Ethical Hacking Academy portal tooling.
 * sync-content.mjs: copies the tutorial series into public/content/tutorials/
 * and regenerates public/content/manifest.json from the content tree. */

import { readdirSync, readFileSync, writeFileSync, mkdirSync, cpSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const content = join(root, "public", "content");

function mdTitle(src, fallback) {
  const m = src.match(/^#\s+(.+)$/m);
  return m ? m[1].trim() : fallback;
}

function listMd(dir) {
  try {
    return readdirSync(dir).filter((f) => f.endsWith(".md")).sort();
  } catch { return []; }
}

function sizeLabel(p) {
  try { return `${(statSync(p).size / 1024 / 1024).toFixed(1)} MB`; } catch { return undefined; }
}

// 1. sync tutorials from repo root
const tutorialsSrc = join(root, "..", "tutorials");
mkdirSync(join(content, "tutorials"), { recursive: true });
for (const f of listMd(tutorialsSrc)) {
  cpSync(join(tutorialsSrc, f), join(content, "tutorials", f));
}

// 2. build manifest
const manifest = { version: 1, collections: [], downloads: [] };
const order = { "main-book": 0, workbook: 1, tutorials: 2, guides: 3 };

for (const coll of ["main-book", "workbook", "guides", "tutorials"]) {
  const dir = coll === "tutorials" ? join(content, "tutorials") : join(content, coll);
  const docs = listMd(dir).map((f, i) => {
    const raw = readFileSync(join(dir, f), "utf8");
    const kind = coll === "workbook" ? "lab" : coll === "guides" ? "guide" : coll === "tutorials" ? "tutorial" : "book";
    return {
      id: `${coll}/${f.replace(/\.md$/, "")}`,
      path: `${coll}/${f}`,
      title: mdTitle(raw, f.replace(/\.md$/, "")),
      kind: coll === "main-book" && /^front/.test(f) ? "front" : kind,
      order: i,
    };
  });
  manifest.collections.push({
    id: coll,
    title: { "main-book": "Main Book", workbook: "Companion Workbook", tutorials: "Tutorial Series", guides: "Trainer & Student Guides" }[coll] ?? coll,
    docs,
  });
}

manifest.collections.sort((a, b) => (order[a.id] ?? 9) - (order[b.id] ?? 9));

// 3. downloads (built artifacts if present)
const dl = join(content, "downloads");
mkdirSync(dl, { recursive: true });
const candidates = [
  ["../books/main-book.pdf", "Main Book (PDF)", "The full 12-chapter book, ~92 pages"],
  ["../books/companion-workbook.pdf", "Companion Workbook (PDF)", "12 labs, worksheets, debugging challenges, answer keys"],
  ["../books/main-book.docx", "Main Book (DOCX)", "Word source of the main book"],
  ["../books/companion-workbook.docx", "Companion Workbook (DOCX)", "Word source of the workbook"],
  ["../training/trainer-guide.pdf", "Trainer Guide (PDF)", "Timetable, demos, misconception clinic, troubleshooting matrix"],
  ["../training/student-guide.pdf", "Student Guide (PDF)", "Prep checklist, weekly flow, checkpoints, glossary, action plan"],
  ["../training/trainer-guide.docx", "Trainer Guide (DOCX)", "Word source of the trainer guide"],
  ["../training/student-guide.docx", "Student Guide (DOCX)", "Word source of the student guide"],
  ["../training/slide-deck.pptx", "Slide Deck (PPTX)", "24 slides with full speaker notes and lab cues"],
  ["../training/slide-deck.pdf", "Slide Deck (PDF)", "Printable deck"],
];
for (const [rel, name, note] of candidates) {
  const src = join(root, rel);
  try {
    statSync(src);
    manifest.downloads.push({ name, path: `content/downloads/${rel.split("/").pop()}`, note, size: sizeLabel(src) });
    cpSync(src, join(dl, rel.split("/").pop()));
  } catch { /* artifact not built yet — skipped */ }
}

writeFileSync(join(content, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log(`manifest: ${manifest.collections.map((c) => `${c.id}=${c.docs.length}`).join(", ")}; downloads: ${manifest.downloads.length}`);
