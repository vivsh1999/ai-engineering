import { Runtime } from "../engine/runtime";
import type { SimDef } from "./types";
import * as LG from "./langgraph";
import * as LC from "./langchain";
import * as PR from "./projects";
import * as PD from "./production";
import * as SJ from "./subjects";

const sims: Record<string, SimDef> = {};
for (const mod of [LG, LC, PR, PD, SJ]) for (const [k, v] of Object.entries(mod)) if (v && typeof v === "object" && "build" in v) sims[k] = v as SimDef;

let problems = 0;
const lines: string[] = [];
for (const [name, sim] of Object.entries(sims)) {
  const exps = sim.experiments ?? [];
  const combos = [Object.fromEntries(exps.map((e) => [e.id, Boolean(e.default)]))];
  for (const e of exps) combos.push({ ...combos[0], [e.id]: !combos[0][e.id] });
  for (const opts of combos) {
    const tag = Object.entries(opts).filter(([, v]) => v).map(([k]) => k).join("+") || "-";
    for (const p of sim.presets) {
      try {
        const rt = new Runtime(sim.build(opts), sim.world());
        rt.start("t", p.input);
        let st = rt.run("t");
        let guard = 0;
        while (st === "interrupted" && guard++ < 5) {
          const h = rt.head("t")!;
          const opts2 = h.interrupt!.static ? [{ value: null }] : typeof sim.resume === "function" ? sim.resume(h.interrupt!.payload) : sim.resume ?? [{ value: true }];
          rt.resume("t", opts2[0].value);
          st = rt.run("t");
        }
        const h = rt.head("t")!;
        lines.push(`${name.padEnd(18)} ${tag.padEnd(28)} ${p.label.padEnd(22)} ${st}${h.error ? "  ERR " + h.error.slice(0, 70) : ""}`);
      } catch (e) {
        problems++;
        lines.push(`${name} ${tag} ${p.label} THREW ${e}`);
      }
    }
    if (sim.tests) {
      const res = sim.tests.map((t) => t.run(() => new Runtime(sim.build(opts), sim.world())));
      lines.push(`${name.padEnd(18)} ${tag.padEnd(28)} TESTS ${res.map((r) => (r.pass ? "✔" : "✖")).join("")}`);
    }
  }
}
console.log(lines.join("\n"));
console.log(problems ? `${problems} crashes` : "no crashes");
