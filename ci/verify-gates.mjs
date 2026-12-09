#!/usr/bin/env node
/**
 * Real verification gates — exit 0 only if all three pass.
 * Do NOT add strip-types import / lesson-count scripts here.
 *
 *   1. app: npm run build
 *   2. app: npm run check
 *   3. node ci/eval-gate.mjs
 */
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const isWin = process.platform === "win32";

const gates = [
  {
    id: "build",
    cwd: path.join(root, "app"),
    cmd: "npm",
    args: ["run", "build"],
  },
  {
    id: "check",
    cwd: path.join(root, "app"),
    cmd: "npm",
    args: ["run", "check"],
  },
  {
    id: "eval-gate",
    cwd: root,
    cmd: "node",
    args: [path.join(root, "ci", "eval-gate.mjs")],
  },
];

let failed = 0;
for (const g of gates) {
  console.log(`\n═══ GATE: ${g.id} ═══`);
  const r = spawnSync(g.cmd, g.args, {
    cwd: g.cwd,
    encoding: "utf8",
    shell: isWin && g.cmd === "npm",
    stdio: "inherit",
  });
  const ok = r.status === 0;
  console.log(ok ? `PASS  ${g.id}` : `FAIL  ${g.id} (exit ${r.status ?? "null"})`);
  if (!ok) {
    failed++;
    console.error(`\nverify-gates: stopping after failed gate "${g.id}".`);
    process.exit(r.status && r.status > 0 ? r.status : 1);
  }
}

console.log(`\nverify-gates: all ${gates.length} real gates passed.`);
process.exit(0);
