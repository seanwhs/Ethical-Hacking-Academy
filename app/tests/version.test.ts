import { describe, expect, it } from "vitest";
import { APP_VERSION } from "../src/lib/version";

describe("version", () => {
  it("exposes a semver string", () => {
    expect(APP_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });
});
