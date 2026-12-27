# Part 1 — Project Scaffold

> **Status:** Completed: Part 0 · Active: Part 1 scaffold · Next: Part 2 hash lab
> **Goal:** a strict-TypeScript workspace where `npm test` is green on a deliberately trivial test — the toolchain earns trust before the code does.

## The Target

A repository skeleton that satisfies five commands without warnings:

```bash
npm ci && npx tsc --noEmit && npm test && npm run build && npm run cli -- help
```

If any of those five fail, nothing else in this series may proceed. This mirrors the academy repo's audit philosophy: gates before features.

## The Concept

**Why strictness first?** Security code fails loudly or fails catastrophically; TypeScript's `strict: true` moves failures from the second category to the first. `noUncheckedIndexedAccess` makes every array index a possible `undefined` — exactly the discipline you want when writing parsers that face malformed input (log lines, CIDR strings, ciphers with weird keys).

**Why zero runtime dependencies?** Two reasons. Pedagogical: students can read the whole supply chain. Practical: the bundle embeds into the academy portal inside a sandboxed iframe — a 14 kB bundle needs no tree-shaking heroics, and `npm audit` has nothing to flag.

**Why Vitest?** It shares TypeScript's config, runs ESM natively, and its watch loop makes the verify-constantly habit cheap.

## The Implementation

**package.json** (the scripts are the contract):

```json
{
  "name": "securitylab-console",
  "version": "1.0.0",
  "type": "module",
  "private": true,
  "engines": { "node": ">=22" },
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "test": "vitest run",
    "test:watch": "vitest",
    "cli": "tsx src/cli/index.ts"
  },
  "devDependencies": {
    "@types/node": "^22.10.0",
    "tsx": "^4.19.0",
    "typescript": "^5.7.0",
    "vite": "^6.0.0",
    "vitest": "^3.0.0"
  }
}
```

**tsconfig.json**:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "types": ["node", "vitest/globals"],
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noEmit": true,
    "skipLibCheck": true
  },
  "include": ["src", "tests"]
}
```

**A trivial proof of life** — `src/lib/version.ts`:

```ts
export const APP_VERSION = "1.0.0";
```

`tests/version.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { APP_VERSION } from "../src/lib/version";

describe("version", () => {
  it("exposes a semver string", () => {
    expect(APP_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });
});
```

## The Verification

```bash
npm ci && npx tsc --noEmit && npm test
# ✓ tests/version.test.ts (1 test) 1ms
# Test Files  1 passed (1)
```

Checklist before Part 2: `npm test` green; `tsc --noEmit` silent; `npm run cli -- help` prints usage (a ten-line dispatcher you will grow in Part 7). If `tsx` complains about ESM, confirm `"type": "module"` is present — the error message never says that, and losing an afternoon to it is a rite of passage we would rather you skip.

Next: **Part 2 — Hash Lab**, the first real module, where WebCrypto and a hand-rolled MD5 meet their first malformed inputs.
