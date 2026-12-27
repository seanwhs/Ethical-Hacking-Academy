# Ethical Hacking Academy — Portal (website/)

React 19 + TypeScript (strict) + Vite + Tailwind CSS + shadcn-style UI primitives (Radix) + React Router DOM v7 + React Three Fiber (drei). FOSS only — see `../THIRD_PARTY_NOTICES.md`.

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Landing with curriculum overview |
| `/library` | Reader index: main book (13 docs), workbook (3), tutorials (10), guides (2) with title filter + collection tabs |
| `/read/:docId` | Full reader: MD rendering (callouts, tables, highlighted code, figures), rigor toggle filtering, prev/next, print worksheet |
| `/live-demo` | SecurityLab console embedded in a sandboxed iframe with Reset / View Source / Open Tutorial / Full-Screen controls |
| `/simulation` | Packet Quest — lazy-loaded R3F 3D simulation with WebGL-fallback 2D mode |
| `/uploader` | Drag-and-drop content library: MIME/size validation, IndexedDB persistence, JSON manifest export/import, safe removal |
| `/mastery` | Tracker (visited docs, 12 labs, quiz attempts) + 24-question quiz bank with rationales, JSON/CSV export-import, reset |
| `/downloads` | Direct downloads for all book/training artifacts |
| `/about` | Author bio, ethics & scope |
| `*` | 404 page (also served by `dist/404.html` on GitHub Pages) |

## Build & run

```bash
npm ci
npm run sync:content      # regenerate public/content/manifest.json + sync tutorials/
npm run build             # tsc --noEmit && vite build (+ 404.html copy)
VITE_BASE=/RepoName/ npm run build   # GitHub Pages sub-path build
npm run preview           # serve dist with SPA fallback
npm test                  # Vitest + Testing Library (jsdom, fake-indexeddb)
npm run e2e               # Playwright smoke (needs: npx playwright install chromium)
```

Rigor toggles persist per learner in `localStorage` (`eha.rigor`); the mastery tracker in `eha.mastery.v1` with JSON export/import; the uploader in IndexedDB (`eha-uploader`).

## Notes

- The embedded console (`public/app/`) is built from `../app` with `base: './'` — always rebuild there first: `cd ../app && npm run build`, then copy `dist/*` here.
- Images resolve against `/content/figures/…`; docs live in `public/content/<collection>/…`.
- Code quality gates: `tsc --noEmit` (strict, `noUncheckedIndexedAccess`), Vitest with coverage thresholds (80/80/75/80), Playwright zero-console-error smoke.
