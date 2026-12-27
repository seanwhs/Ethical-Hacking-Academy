# Part 0 — Introduction: What We Are Building

> **Status:** Completed: Part 0 architecture/setup · Active: Part 1 scaffold · Next: Part 2 hash lab
> **Series:** Building the SecurityLab Console — TypeScript 5.x on Node.js 22 LTS
> **Ethics note:** every technique in this series is implemented for *defense education* and runs only on data you supply. No scanning, no network attacks, no credential cracking.

## The Target

By the end of this series you will have built and shipped the **SecurityLab Console**: the browser-based laboratory that ships with the Ethical Hacking Academy repository (mounted at `/app` on the academy portal, and usable standalone). It has five teaching modules, each mapped to main-book chapters:

| Module | Teaches | Book chapters |
| --- | --- | --- |
| Hash Lab | Hash properties, avalanche, fingerprint lengths | 2, 6 |
| Entropy Auditor | Password entropy arithmetic, crack-time honesty | 2, 6 |
| Cipher Playground | Classical ciphers, keys vs algorithms (Kerckhoffs) | 2 |
| Subnet Calculator | IPv4/CIDR math for scoping and segmentation | 1, 4, 11 |
| Log Analyzer | Auth-log parsing and brute-force detection | 6, 11 |

The same codebase exposes a **CLI** (`npm run cli -- <module>`) so every module is scriptable in labs, and a **browser bundle** (vanilla TypeScript + Vite, zero runtime framework) that embeds into the React portal inside a sandboxed iframe.

## The Concept

The series teaches professional TypeScript engineering *through* security education rather than alongside it. Four ideas carry the whole build:

1. **Pure core, thin shell.** All logic lives in `src/lib/*.ts` as pure, deterministic functions with zero I/O. The CLI and the DOM are shells around the same core. This is why the same Vitest suite can test everything.
2. **Types as contracts.** Every parser returns a typed result or `null` — never a thrown string, never `any`. The Subnet Calculator's `parseCidr(): SubnetInfo | null` is the pattern for the whole codebase.
3. **Verify constantly.** Each part ends with a runnable verification — a test file, a CLI invocation with expected output, or a browser checklist. Nothing is "done" until its verification passes.
4. **Education-grade transparency.** Where the app shows a security claim (crack-time estimates, detection counts), the code shows the exact formula and its assumptions, because students will read the source. No magic numbers without a comment naming their source.

## The Implementation

The repository layout this series builds:

```text
app/
├── package.json            # scripts: dev, build, test, cli
├── tsconfig.json           # strict: true, Node 22 target, DOM libs for web
├── vite.config.ts          # base: './'  (relative — required for embedding)
├── index.html              # shell for the browser bundle
├── src/
│   ├── lib/                # pure logic (the heart — every line unit-tested)
│   │   ├── hash.ts         # sha256Hex (WebCrypto), md5Hex (pure TS)
│   │   ├── entropy.ts      # charsetPool, entropyBits, crackTimeLabel
│   │   ├── cipher.ts       # caesar, vigenere, xorHex
│   │   ├── subnet.ts       # parseCidr → SubnetInfo | null
│   │   ├── logparse.ts     # parseAuthLine, detectBruteForce, summarize
│   │   └── validate.ts     # small typed guards used by CLI + web
│   ├── cli/index.ts        # hand-rolled argv dispatch (no deps)
│   ├── web/main.ts         # DOM wiring for the five modules
│   └── styles.css
└── tests/                  # Vitest suites mirroring src/lib 1:1
```

Node 22 LTS, TypeScript 5.x strict mode, Vitest 3 for tests, Vite 6 for the browser bundle. Deliberately **zero runtime dependencies** — the security-education value includes reading every line.

## The Verification

You are set up for this series when:

```bash
node --version   # v22.x
npm --version    # ≥ 10
npx tsc --version # ≥ 5.0
```

and you can answer, without looking: which layer of our architecture may never import `fs` or touch the DOM, and why? (Answer: `src/lib/` — purity is what makes it testable everywhere, embeddable anywhere, and auditable by students.)

Next: **Part 1 — Project Scaffold**, where we make the toolchain earn our trust before we write a single line of security code.
