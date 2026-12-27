// License: MIT — Ethical Hacking Academy portal E2E smoke tests.
import { expect, test } from "@playwright/test";

const ROUTES = ["/", "/library", "/live-demo", "/simulation", "/mastery", "/uploader", "/downloads", "/about"];

test("home renders hero and features", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Ethical Hacking");
  await expect(page.getByRole("link", { name: "Open the Library" })).toBeVisible();
});

for (const route of ROUTES) {
  test(`route ${route} renders without errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
    await page.goto(route);
    await expect(page.locator("main")).toBeVisible();
    expect(errors, `console/page errors on ${route}: ${errors.join(" | ")}`).toEqual([]);
  });
}

test("404 fallback: unknown route renders the NotFound page", async ({ page }) => {
  await page.goto("/definitely-not-a-route");
  await expect(page.getByTestId("not-found")).toBeVisible();
  await expect(page.getByRole("link", { name: "Open the Library" })).toBeVisible();
});

test("embedded app sandbox loads the console and exposes controls", async ({ page }) => {
  await page.goto("/live-demo");
  const frame = page.frameLocator('[data-testid="sandbox-frame"]');
  await expect(frame.locator("h1")).toContainText("SecurityLab Console", { timeout: 15000 });
  await expect(page.getByRole("button", { name: /Reset \/ Sandbox State/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Full-Screen/ })).toBeVisible();
  // console module responds inside the sandbox
  await frame.locator("#hash-input").fill("abc");
  await frame.locator("#hash-run").click();
  await expect(frame.locator("#hash-sha256")).toContainText("ba7816bf");
});

test("3D simulation mounts canvas or shows explicit fallback", async ({ page }) => {
  await page.goto("/simulation");
  await page.waitForTimeout(1500);
  const canvas = page.locator("canvas");
  const fallback = page.getByTestId("game-fallback");
  const either = canvas.or(fallback);
  await expect(either.first()).toBeVisible({ timeout: 15000 });
});

test("mastery quiz scores with rationales; tracker persists", async ({ page }) => {
  await page.goto("/mastery");
  const first = page.getByTestId("quiz-item").first();
  await first.getByRole("radio").first().check();
  await page.getByRole("button", { name: "Score my answers" }).click();
  await expect(page.getByTestId("quiz-score")).toContainText("Score:");
  const rationales = page.getByTestId("rationale");
  expect(await rationales.count()).toBeGreaterThan(0);
  // persistence: reload and confirm the attempt survives
  await page.reload();
  await expect(page.getByTestId("tracker-summary")).toContainText("quiz attempts");
});

test("uploader rejects unsupported files and accepts markdown (IndexedDB round-trip)", async ({ page }) => {
  await page.goto("/uploader");
  await page.setInputFiles('input[type="file"]', [
    { name: "payload.exe", mimeType: "application/x-msdownload", buffer: Buffer.from("MZ") },
  ]);
  await expect(page.getByTestId("upload-errors")).toContainText("unsupported type");
  await page.setInputFiles('input[type="file"]', [
    { name: "notes.md", mimeType: "text/markdown", buffer: Buffer.from("# notes") },
  ]);
  await expect(page.getByTestId("item-list")).toContainText("notes.md");
});

test("reader renders a real chapter and the rigor toggle filters tracks", async ({ page }) => {
  await page.goto("/read/main-book/ch-01");
  await expect(page.getByRole("heading", { name: /Chapter 1/ })).toBeVisible({ timeout: 15000 });
  const applied = page.getByRole("button", { name: "Applied", exact: true });
  if (await applied.isVisible()) {
    await applied.click();
    await expect(page.getByText("forward secrecy", { exact: false })).toHaveCount(0);
  }
});

test("keyboard navigation reaches the primary nav", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const focused = page.evaluate(() => document.activeElement?.tagName ?? "");
  expect(["A", "BUTTON", "INPUT"].includes(await focused)).toBeTruthy();
});
