# Part 7 — Input Hardening and the CLI

> **Status:** Completed: Parts 0–6 · Active: Part 7 input hardening · Next: Part 8 tests & CI
> **Goal:** a dependency-free CLI whose every argument passes typed guards — the same discipline the lib layer already enforces, applied to the shell surface.

## The Target

```bash
npm run cli -- hash sha256 "abc"       # → digest
npm run cli -- hash md5 --bogus "abc"  # → usage error, exit 2, one-line reason
npm run cli -- subnet 10.0.5.0/24      # → SubnetInfo block
npm run cli -- cipher vigenere "HI" "" # → RangeError caught, rendered as: key must contain A-Z
```

and `tests/cli.test.ts` green (the dispatcher is factored so tests call `runCommand(argv)` directly — no process spawning in unit tests).

## The Concept

The CLI is the *least* trusted interface in the app, because it is the one fed by tab-completion, aliases, muscle memory, and lab documentation. Three rules govern it:

1. **Validate before dispatch, never inside handlers.** Guards run once, in one place; handlers receive values they may trust by construction. This mirrors the book's Chapter 9 principle — validate at the boundary, in this case `argv` instead of HTTP.
2. **Errors are data.** `runCommand` returns `{ code: number; message?: string; output?: string }` rather than calling `process.exit` — exit codes belong to the thinnest possible `main()`, which keeps the whole dispatcher unit-testable.
3. **Usage text is part of the security posture.** Every module's help line shows one example with the expected output prefix; students copy examples, and a copyable example that verifies itself is documentation that cannot rot.

The guards themselves live in `src/lib/validate.ts` — deliberately hand-rolled instead of a schema library, to keep the zero-dependency promise and because teaching guards *is* the lesson.

## The Implementation

`src/lib/validate.ts`:

```ts
export function isNonEmptyString(v: unknown, name: string): string {
  if (typeof v !== "string" || v.length === 0) {
    throw new RangeError(`${name} must be a non-empty string`);
  }
  return v;
}

export function clampInt(v: unknown, name: string, min: number, max: number): number {
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isInteger(n) || n < min || n > max) {
    throw new RangeError(`${name} must be an integer in [${min}, ${max}]`);
  }
  return n;
}

export function oneOf<T extends string>(v: string, allowed: readonly T[], name: string): T {
  if (!(allowed as readonly string[]).includes(v)) {
    throw new RangeError(`${name} must be one of: ${allowed.join(", ")}`);
  }
  return v as T;
}
```

`src/cli/index.ts` (dispatch excerpt):

```ts
import { hashHex } from "../lib/hash";
import { entropyBits, verdict, patternWarning } from "../lib/entropy";
import { parseCidr } from "../lib/subnet";
import { caesar, vigenere } from "../lib/cipher";
import { readFileSync } from "node:fs";
import { parseAuthLine, detectBruteForce } from "../lib/logparse";
import { oneOf, isNonEmptyString } from "../lib/validate";

export type CommandResult = { code: number; message?: string };

export async function runCommand(argv: string[]): Promise<CommandResult> {
  const [mod, ...rest] = argv;
  try {
    switch (mod) {
      case "hash": {
        const algo = oneOf(rest[0] ?? "", ["sha256", "md5"] as const, "algorithm");
        const input = isNonEmptyString(rest[1], "input");
        console.log(await hashHex(algo, input));
        return { code: 0 };
      }
      case "subnet": {
        const info = parseCidr(rest[0] ?? "");
        if (!info) return { code: 1, message: "invalid CIDR (try 10.0.5.0/24)" };
        console.log(`network=${info.network} broadcast=${info.broadcast} ...`);
        return { code: 0 };
      }
      // entropy / cipher / log cases elided — same shape
      default:
        return { code: 2, message: usage() };
    }
  } catch (err) {
    return { code: 2, message: err instanceof Error ? err.message : String(err) };
  }
}
```

Note the three exit codes and what they *mean*: `0` verified output; `1` valid command, invalid domain input (the caller's data was bad); `2` usage error or thrown guard (the caller's *invocation* was bad). Scripts in the labs branch on the difference — and so will yours in production someday.

## The Verification

`tests/cli.test.ts` (the dispatcher is async-returning-data, so tests need no mocks):

```ts
import { describe, expect, it } from "vitest";
import { runCommand } from "../src/cli/index";

describe("runCommand", () => {
  it("hashes via dispatch", async () => {
    expect(await runCommand(["hash", "sha256", "abc"]))
      .toMatchObject({ code: 0 });
  });
  it("usage error on unknown module (exit 2)", async () => {
    expect(await runCommand(["nope"])).toMatchObject({ code: 2 });
  });
  it("domain error on bad CIDR (exit 1)", async () => {
    expect(await runCommand(["subnet", "10.0.5.999/24"])).toMatchObject({ code: 1 });
  });
  it("guard throws surface as exit 2 with reason", async () => {
    const r = await runCommand(["cipher", "vigenere", "HI", "123"]);
    expect(r.code).toBe(2);
    expect(r.message).toContain("A-Z");
  });
});
```

Manual shell verification, then a habit check: run each example from Parts 2–6's "Target" blocks verbatim. Documentation examples that pass are why the workbook's Answer Keys can say "run the command and compare".

Next: **Part 8 — Tests and CI**, where the suite gets coverage thresholds, deterministic teardown, and the GitHub Actions gate that the academy repo's audit philosophy demands.
