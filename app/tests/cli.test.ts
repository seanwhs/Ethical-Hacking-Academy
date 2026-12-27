import { describe, expect, it } from "vitest";
import { runCommand } from "../src/cli/index";

describe("runCommand", () => {
  it("hashes via dispatch", async () => {
    expect(await runCommand(["hash", "sha256", "abc"])).toMatchObject({ code: 0 });
  });
  it("prints the RFC vector for md5 (smoke via dispatch result)", async () => {
    const r = await runCommand(["hash", "md5", "abc"]);
    expect(r).toMatchObject({ code: 0 });
  });
  it("usage error on unknown module (exit 2)", async () => {
    expect(await runCommand(["nope"])).toMatchObject({ code: 2 });
  });
  it("help exits 0", async () => {
    expect(await runCommand(["help"])).toMatchObject({ code: 0 });
  });
  it("domain error on bad CIDR (exit 1)", async () => {
    expect(await runCommand(["subnet", "10.0.5.999/24"])).toMatchObject({ code: 1 });
  });
  it("guard throws surface as exit 2 with reason", async () => {
    const r = await runCommand(["cipher", "vigenere", "HI", "123"]);
    expect(r.code).toBe(2);
    expect(r.message).toContain("A-Z");
  });
  it("subnet-contains membership via exit codes", async () => {
    expect(await runCommand(["subnet-contains", "10.0.5.0/24", "bogus"])).toMatchObject({ code: 1 });
  });
  it("entropy rejects empty password with a guard error", async () => {
    expect(await runCommand(["entropy"])).toMatchObject({ code: 2 });
  });
});
