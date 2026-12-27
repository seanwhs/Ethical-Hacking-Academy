import { defineConfig } from "vite";

// License: MIT — Ethical Hacking Academy / SecurityLab Console
// base: "./" is MANDATORY: the bundle is embedded at website/public/app/ and
// served from a sub-path (GitHub Pages /<repo>/app/) inside a sandboxed iframe.
// Relative asset URLs are the only safe form there (see tutorials part-09).
export default defineConfig({
  base: "./",
  build: { outDir: "dist", sourcemap: false, target: "es2022" },
});
