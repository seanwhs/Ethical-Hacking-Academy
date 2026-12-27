import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { cpSync, existsSync } from "node:fs";

const here = dirname(fileURLToPath(import.meta.url));

// License: MIT — Ethical Hacking Academy portal.
// VITE_BASE drives GitHub Pages sub-path hosting:
//   VITE_BASE=/RepoName/ npm run build   → base "/RepoName/"
//   npm run build                        → base "/"
const base = process.env.VITE_BASE ?? "/";

export default defineConfig({
  base,
  plugins: [
    react(),
    {
      // copy dist/index.html → dist/404.html (GitHub Pages SPA fallback guarantee)
      name: "spa-404-fallback",
      apply: "build",
      closeBundle() {
        const outDir = resolve(here, "dist");
        const src = resolve(outDir, "index.html");
        if (existsSync(src)) {
          cpSync(src, resolve(outDir, "404.html"));
          console.log("copied dist/index.html → dist/404.html");
        }
      },
    },
  ],
  resolve: { alias: { "@": resolve(here, "src") } },
  build: { outDir: "dist", sourcemap: false, target: "es2022", chunkSizeWarningLimit: 1600 },
});
