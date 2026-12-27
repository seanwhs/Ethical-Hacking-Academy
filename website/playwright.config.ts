import { defineConfig, devices } from "@playwright/test";

// License: MIT — Ethical Hacking Academy portal E2E.
// Serves the production build with SPA fallback (vite preview) and asserts
// route rendering, 404 fallback, sandbox controls, 3D mount/fallback, and
// zero uncaught page errors.
export default defineConfig({
  testDir: "./e2e",
  timeout: 45_000,
  fullyParallel: false,
  retries: 0,
  use: { baseURL: "http://localhost:4173", trace: "off" },
  webServer: {
    command: "npm run preview -- --port 4173 --strictPort",
    url: "http://localhost:4173",
    reuseExistingServer: false,
    timeout: 60_000,
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
