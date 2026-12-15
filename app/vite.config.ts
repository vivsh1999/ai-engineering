import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, relative } from "node:path";

/** Injects the list of built files into dist/sw.js so the whole site is precached for offline use. */
function precacheManifest(): Plugin {
  let outDir = "dist";
  return {
    name: "sw-precache-manifest",
    apply: "build",
    configResolved(c) { outDir = c.build.outDir; },
    closeBundle() {
      const files: string[] = [];
      const walk = (d: string) => {
        for (const n of readdirSync(d)) {
          const p = join(d, n);
          statSync(p).isDirectory() ? walk(p) : files.push("/" + relative(outDir, p).split("\\").join("/"));
        }
      };
      walk(outDir);
      const list = files.filter((f) => f !== "/sw.js" && !f.endsWith(".map")).sort();
      const version = createHash("sha1").update(list.join("|")).update(
        list.map((f) => readFileSync(join(outDir, f))).reduce((h, b) => h.update(b), createHash("sha1")).digest("hex"),
      ).digest("hex").slice(0, 10);
      const swPath = join(outDir, "sw.js");
      const out = readFileSync(swPath, "utf8")
        .replace('"__PRECACHE__"', JSON.stringify(["/", ...list]))
        .replace("__VERSION__", version);
      writeFileSync(swPath, out);
    },
  };
}

// Lessons import the real, runnable example files from ../examples and ../agents.
export default defineConfig({
  plugins: [react(), precacheManifest()],
  base: "./",
  server: {
    port: 5178,
    fs: { allow: [".."] },
    // `vite dev` has no Worker; forward the sync API to `wrangler dev` (npm run dev:api at repo root).
    proxy: { "/api": "http://localhost:8787" },
  },
});
