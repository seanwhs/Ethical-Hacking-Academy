# Part 9 — Packaging and Embedding

> **Status:** Completed: Parts 0–8 · Active: Part 9 packaging & embed · Next: (series complete — extend it in your own fork)
> **Goal:** produce the static bundle at `website/public/app/` with fully relative asset paths, embed it in the React portal's sandboxed iframe with Reset / View Source / Full-Screen controls, and close the loop with the audit gate.

## The Target

```bash
cd app && npm run build
# dist/index.html + dist/assets/*.js with relative references
cp -r dist/* ../website/public/app/
open ../website            # portal → Live Demo: console renders inside the sandbox frame
```

…and the audit gate passes: `scripts/audit/audit-repo.mjs` finds **no leading-`/` asset references** in `website/public/app/index.html` (hard-coded absolute paths are the classic breakage that only appears after deploying under `/RepoName/`).

## The Concept

The embedded console must survive three hostile contexts: GitHub Pages sub-path hosting (`/academy/app/…`), the portal's sandboxed iframe (`sandbox="allow-scripts"`, no same-origin storage), and fully offline use (file:// or air-gapped lab machines). One decision solves all three: **build with `base: "./"`** so every asset URL is relative, plus a **runtime storage adapter** that detects an unavailable or partitioned `localStorage` and transparently falls back to in-memory state — showing the portal's "Running in client-side sandbox mode" banner in that case rather than pretending persistence exists.

The iframe contract is small and deliberate. The *parent* (React portal) owns the chrome: Reset button (posts a message the child obeys), View Source / Open Tutorial Step links (navigate the parent's router), Full-Screen toggle (CSS on the container), and the offline banner. The *child* stays chrome-less and listens for one `postMessage` — `{ type: "securitylab:reset" }` — that clears its state. Ten lines of contract, zero coupling: the child runs standalone in a lab VM with no portal present.

## The Implementation

**`app/vite.config.ts`** — the entire decision in five lines:

```ts
import { defineConfig } from "vite";
export default defineConfig({
  base: "./",                       // relative assets — mandatory for sub-path + iframe embedding
  build: { outDir: "dist", sourcemap: false },
});
```

**The storage adapter** (`src/web/storage.ts`):

```ts
export interface KVStore {
  get(key: string): string | null;
  set(key: string, value: string): void;
  clear(): void;
  readonly persistent: boolean;
}

export function detectStore(): KVStore {
  try {
    const probe = "__sl_probe__";
    localStorage.setItem(probe, "1");
    localStorage.removeItem(probe);
    return {                                   // real localStorage
      persistent: true,
      get: k => localStorage.getItem(k),
      set: (k, v) => localStorage.setItem(k, v),
      clear: () => localStorage.clear(),
    };
  } catch {
    const mem = new Map<string, string>();     // sandboxed / blocked — honest fallback
    return {
      persistent: false,
      get: k => mem.get(k) ?? null,
      set: (k, v) => void mem.set(k, v),
      clear: () => mem.clear(),
    };
  }
}
```

The UI reads `persistent` exactly once, at boot, and renders the banner when false: *"Running in client-side sandbox mode — state will not persist after reload."* Honesty over heroics.

**The reset contract** (`src/web/main.ts` excerpt):

```ts
window.addEventListener("message", (ev) => {
  if (ev.data?.type === "securitylab:reset") {
    store.clear();
    for (const fn of resetHooks) fn();         // each module re-registers its resetter
  }
});
```

**The parent side** (portal, shown here for context — full React source lives in `website/src/pages/LiveDemo.tsx`):

```tsx
<iframe title="SecurityLab Console (client-side sandbox)"
        src={`${import.meta.env.BASE_URL}app/index.html`}
        sandbox="allow-scripts allow-same-origin"
        className="h-[560px] w-full rounded-xl border" />
```

and the Build & Bundle audit checks it end-to-end: builds `app`, copies `dist/*` into `website/public/app/`, asserts `index.html` contains no `src="/…"` or `href="/…"` absolute asset leaks, and asserts the size budget (≤ 2 MB raw — the console weighs ~90 kB).

## The Verification

The four-command close-out:

```bash
cd app && npm run ci:local            # type → test → build
cp -r dist/* ../website/public/app/
grep -nE '(src|href)="/' ../website/public/app/index.html && echo "FAIL: absolute path leak" || echo "OK: relative assets"
du -sh ../website/public/app          # within the 2 MB budget
```

Then the human checks, in order: portal → Live Demo loads and all five modules respond; Reset clears state; the sandbox banner appears when storage is partitioned (verify by loading through the iframe, not standalone); Full-Screen keeps the console usable at 375 px width — the portal's responsiveness rule applies inside the frame, too.

**Series complete.** You have built a typed, tested, zero-dependency security-teaching tool and embedded it in a portal that documents it. Extend it in your fork: the Part 0 architecture table has an empty row waiting for your module — pick a book chapter, add `src/lib/yourModule.ts`, write the tests first, and keep the gates green.
