#!/usr/bin/env node
/**
 * Offline eval gate — no API key.
 * Exit 0 only if every frozen trajectory case passes.
 * Wire this into CI so prompt/graph PRs cannot merge red.
 */
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const frozenSuite = [
  {
    id: "triage-routes",
    run: () =>
      spawnSync(
        "node",
        ["--experimental-strip-types", "--test", "stages/10-triage-tests.ts"],
        { cwd: path.join(root, "agents"), encoding: "utf8" },
      ),
  },
  {
    id: "engine-semantics",
    run: () =>
      spawnSync(
        "npm",
        ["test"],
        { cwd: path.join(root, "app"), encoding: "utf8", shell: process.platform === "win32" },
      ),
  },
];

let failed = 0;
for (const t of frozenSuite) {
  const r = t.run();
  const ok = r.status === 0;
  console.log(`${ok ? "PASS" : "FAIL"}  ${t.id}`);
  if (!ok) {
    failed++;
    if (r.stdout) console.log(r.stdout.slice(0, 2000));
    if (r.stderr) console.log(r.stderr.slice(0, 2000));
  }
}

if (failed) {
  console.error(`\nGate RED: ${failed} suite(s) failed. Do not merge.`);
  process.exit(1);
}
console.log("\nGate GREEN: frozen suite passed.");
