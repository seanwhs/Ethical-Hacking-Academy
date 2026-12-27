# Ethical Hacking Academy

**From Footprinting to Fortification** — a complete, FOSS educational ecosystem for teaching ethical hacking the professional way: full-length book, companion workbook, multi-file tutorials, trainer and student guides, a reference application, and an interactive React + 3D portal.

**Draft Edition · December 2026** · Author: Sean Wong (Enterprise Architect, AI-Native Full-Stack Developer, ACTA-certified Technical Trainer, Singapore)

> **Ethics first.** Every technique in this curriculum is taught for defense, inside explicitly authorized lab boundaries (10.0.5.0/24, 192.168.56.0/24). The offense/defense boundary is the signature on a scope document — that rule is Chapter 1, and it is graded.

## Repository layout

```text
├── README.md                        ← you are here
├── LICENSE                          MIT (code) + CC BY-SA 4.0 (text & figures)
├── THIRD_PARTY_NOTICES.md           all dependencies, licenses, attributions
├── .github/workflows/deploy-pages.yml   audit → test → build → deploy to GitHub Pages
├── scripts/audit/audit-repo.mjs     runnable audit gates (see below)
├── books/                           main-book.{docx,pdf}, companion-workbook.{docx,pdf}
├── training/                        slide-deck.{pptx,pdf}, trainer-guide.{docx,pdf}, student-guide.{docx,pdf}
├── tutorials/                       part-00 … part-09 build-along series (MD)
├── app/                             SecurityLab Console — TS + Vite + Vitest, zero runtime deps
└── website/                         React 19 + TypeScript + Tailwind + shadcn-style UI + R3F portal
    ├── public/content/              book/workbook/guides MD, figures, datasets, quizzes.json, manifest.json
    ├── public/app/                  built SecurityLab console (embedded via sandboxed iframe)
    ├── src/                         reader, downloads, live demo, 3D simulation, uploader, mastery tracker
    ├── tests/                       Vitest + Testing Library unit/component tests
    └── e2e/                         Playwright smoke tests
```

## The curriculum

| Phase | Chapters | Weeks (6-week cohort) |
| --- | --- | --- |
| I — Foundations | 1 Mindset & law · 2 Cryptography | 1 |
| II — Recon & Discovery | 3 Footprinting · 4 Scanning & Enumeration · 5 Vulnerability Analysis | 2–3 |
| III — Threat Vectors | 6 System & Malware · 7 Sniffing & Sessions · 8 Social Engineering & DoS · 9 Web & SQLi · 10 Wireless/Mobile/IoT/OT | 4–5 |
| IV — Defense & Capstone | 11 Cloud & Detection · 12 Reporting & Capstone | 6 |

The **main book** (~27,000 words, 12 chapters, 18 figures) follows the Four-Question Framework (What/Why/When/How) with rigor tracks (Applied / Analytical / Deep-Dive), pitfall-trap labs, misconceptions, and self-checks. The **companion workbook** maps 1:1 with 12 labs, 2 architecture worksheets, 6 debugging challenges, and complete answer keys. **Tutorials** build the bundled SecurityLab Console step by step (Target → Concept → Implementation → Verification).

## Quick start

Prerequisites: Node.js ≥ 22 LTS, npm ≥ 10.

```bash
# portal (website)
cd website
npm ci
npm run sync:content        # refresh manifest + tutorial copies
npm run build               # or: VITE_BASE=/RepoName/ npm run build   (GitHub Pages)
npm run preview             # serve dist with SPA fallback

# unit tests
npm test

# e2e smoke (builds must exist first)
npx playwright install chromium   # once
npm run e2e

# reference application (also embedded at website/public/app)
cd ../app
npm ci && npm test && npm run build && npm run cli -- help

# full audit gates
cd .. && node scripts/audit/audit-repo.mjs
```

## Audit gates

`scripts/audit/audit-repo.mjs` verifies: license artifacts, no scraper debris (`hts-cache/`, `hts-log.txt`, `.whtt`, `cdn-cgi/`), no TODO/stub markers, `website/src` is TS/TSX-only, quiz-bank schema (answer + rationale on every item), embedded-app relative assets and 2 MB size budget, manifest sanity, lockfile presence. CI runs the same gates plus `tsc --noEmit`, both test suites, both builds, and the `dist/404.html` copy before deploying to GitHub Pages.

## GitHub Pages

`.github/workflows/deploy-pages.yml` builds with `VITE_BASE=/${{ github.event.repository.name }}/`, copies `dist/index.html` → `dist/404.html`, and deploys via Actions. Local verification: `VITE_BASE=/RepoName/ npm run build && npx serve dist -s`.

## Licenses

- Code (app/, website/, scripts/, workflows): **MIT**
- Book/workbook/guide/tutorial text, figures, cartoons: **CC BY-SA 4.0**
- Everything is FOSS; see `THIRD_PARTY_NOTICES.md` for the full dependency inventory with SPDX identifiers.

## Author

**Sean Wong** is an Enterprise Architect, AI-Native Full-Stack Developer, and ACTA-certified Technical Trainer based in Singapore. He works at the intersection of agentic AI engineering and cybersecurity operations, designing secure, AI-augmented systems for high-stakes environments. Through training in Singapore and regulated industries, he helps engineers and technical leaders move from experimental AI pilots to resilient production systems.
