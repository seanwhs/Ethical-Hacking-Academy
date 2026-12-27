# Part 8 — The Test Suite and CI Gate

> **Status:** Completed: Parts 0–7 · Active: Part 8 tests & CI · Next: Part 9 packaging & embed
> **Goal:** a Vitest suite with per-file coverage floors, deterministic fixtures and teardown, and a GitHub Actions job that runs the five gates on every push.

## The Target

```bash
npm test
# Test Files  7 passed (7)
# Coverage    lib/ hash 100% · entropy 100% · cipher 100% · subnet 100% · logparse 100% · validate 100%
npm run ci:local   # tsc --noEmit && test && build — the whole gate, locally
```

## The Concept

The suite exists to make three promises that the academy's audit gate then verifies mechanically:

1. **Every security claim is a test.** "MD5 padding handles boundary lengths", "the brute-force window slides, not buckets", "a /31 has two usable hosts" — each is a test with a name a reviewer can read. Coverage percentage is a side effect; *named properties* are the product.
2. **Tests are deterministic.** No wall-clock, no randomness, no network. The log parser's timestamps are fixed via an explicit `year` argument; the entropy module's rates are passed, not global. Where the app *must* touch randomness or time, the function takes it as a parameter so tests inject fixed values.
3. **Teardown is explicit.** The CLI tests write no files; the log tests read fixtures from `tests/fixtures/` shipped in-repo; anything a test creates under `os.tmpdir()` is removed in `afterAll`. Flaky green is the same as red, minus the trust.

**Vitest configuration with floors** (`vitest.config.ts`):

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    include: ["tests/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["src/lib/**/*.ts"],
      thresholds: { lines: 95, functions: 95, branches: 90, statements: 95 },
    },
  },
});
```

Floors are *floors*, not targets: the lib modules sit at 100% because their branches are all named behaviors. If a future module cannot reach the floor, the right fix is fewer unreachable branches — dead defensive code fails audits too.

## The Implementation

**Fixture discipline** (`tests/fixtures/auth-sample.log` — shipped, versioned, tiny):

```text
Jan 12 03:14:20 host sshd[1001]: Failed password for root from 203.0.113.66 port 51000 ssh2
Jan 12 03:14:23 host sshd[1002]: Failed password for root from 203.0.113.66 port 51002 ssh2
Jan 12 03:14:26 host sshd[1003]: Failed password for admin from 203.0.113.66 port 51004 ssh2
Jan 12 03:14:29 host sshd[1004]: Failed password for invalid user oracle from 203.0.113.66 port 51006 ssh2
Jan 12 03:14:31 host sshd[1005]: Failed password for root from 203.0.113.66 port 51008 ssh2
Jan 12 03:15:40 host sshd[1006]: Accepted password for admin from 198.51.100.9 port 51010 ssh2
<truncated line without newline
<binary-looking garbage ???>
Feb 30 03:14:00 host sshd[1007]: Failed password for x from 1.2.3.4 port 1 ssh2
```

Nine lines: five failures in 71 seconds from one IP (the suspect), one accepted (the summary line), three malformed (the skip-counter). Every tutorial example and every test that needs a log uses *this file* — one fixture, three consumers, zero drift.

**The CI workflow** lives at the academy repo root (`.github/workflows/deploy-pages.yml`, Part 9 shows the full file); the `app` job is this series' gate:

```yaml
  app-tests:
    runs-on: ubuntu-latest
    defaults: { run: { working-directory: app } }
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm, cache-dependency-path: app/package-lock.json }
      - run: npm ci
      - run: npx tsc --noEmit
      - run: npm test -- --coverage
      - run: npm run build
```

## The Verification

The gate itself is the verification — but walk it once by hand and read two outputs like a reviewer:

```bash
npm test -- --coverage
# look at the uncovered-lines column: for lib/ it should be empty or obviously trivial
npm run ci:local
# tsc → test → build, all green, in that order, every time
```

Then the adversarial habit: delete one line from `src/lib/subnet.ts` (the `/31` branch), run the suite, and watch *which named test* catches it. The test that fires — "handles /31 point-to-point and /32 host routes" — is the sentence you would have written in a review comment anyway. That is the whole philosophy: tests as executable review comments.

Next: **Part 9 — Packaging and Embedding**, where the console becomes the static bundle that lives at `website/public/app/` inside the sandboxed iframe on the portal.
