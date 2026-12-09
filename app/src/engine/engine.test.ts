import { test } from "node:test";
import assert from "node:assert/strict";
import { Runtime, Command, END, START, type GraphSpec } from "./runtime.ts";

const base = (over: Partial<GraphSpec> = {}): GraphSpec => ({
  id: "t", layout: {}, checkpointer: "memory",
  channels: { notes: { reducer: "append", default: () => [] }, status: {} },
  nodes: [
    { id: "a", fn: () => ({ status: "a", notes: ["a"] }) },
    { id: "b", fn: () => ({ status: "b", notes: ["b"] }) },
  ],
  edges: [[START, "a"], ["a", "b"], ["b", END]],
  ...over,
});

test("reducers: append vs overwrite", () => {
  const rt = new Runtime(base(), {});
  rt.start("t1", {}); rt.run("t1");
  assert.deepEqual(rt.head("t1")!.values, { notes: ["a", "b"], status: "b" });
});

test("interrupt re-runs the node from the top and returns the resume value", () => {
  const world = { sideEffects: 0 };
  const rt = new Runtime(base({
    nodes: [{ id: "a", fn: (_s, ctx) => { ctx.world.sideEffects++; const ok = ctx.interrupt("approve?"); return { status: ok ? "yes" : "no" }; } }],
    edges: [[START, "a"], ["a", END]],
  }), world);
  rt.start("t", {});
  assert.equal(rt.run("t"), "interrupted");
  rt.resume("t", true);
  assert.equal(rt.run("t"), "done");
  assert.equal(rt.head("t")!.values.status, "yes");
  assert.equal(world.sideEffects, 2, "code before interrupt() ran twice");
});

test("Command goto + recursion limit", () => {
  const rt = new Runtime(base({
    recursionLimit: 6,
    nodes: [{ id: "a", fn: () => new Command({ goto: "a", update: { notes: ["x"] } }) }],
    edges: [[START, "a"]],
  }), {});
  rt.start("t", {});
  assert.equal(rt.run("t"), "error");
  assert.match(rt.head("t")!.error!, /Recursion limit of 6/);
});

test("checkpointer threads: second invoke continues saved state; memory saver lost on restart", () => {
  const rt = new Runtime(base(), {});
  rt.start("t", {}); rt.run("t");
  rt.start("t", {}); rt.run("t");
  assert.equal(rt.head("t")!.values.notes.length, 4);
  assert.equal(rt.head("other"), undefined);
  rt.restartProcess();
  assert.equal(rt.head("t"), undefined);
});

test("retry policy recovers from one failure", () => {
  let calls = 0;
  const rt = new Runtime(base({
    nodes: [{ id: "a", retry: { maxAttempts: 3 }, fn: () => { if (++calls === 1) throw new Error("timeout"); return { status: "ok" }; } }],
    edges: [[START, "a"], ["a", END]],
  }), {});
  rt.start("t", {});
  assert.equal(rt.run("t"), "done");
  assert.equal(calls, 2);
});

test("fork from an old checkpoint with edited state", () => {
  const rt = new Runtime(base({
    cond: [{ from: "a", route: (s) => (s.status === "a" ? "b" : END), targets: ["b", END] }],
    edges: [[START, "a"], ["b", END]],
  }), {});
  rt.start("t", {}); rt.run("t");
  const afterA = rt.history("t").find((c) => c.node === "a")!;
  rt.fork("t", afterA.id, { status: "edited" });
  rt.run("t");
  assert.equal(rt.head("t")!.values.status, "edited");
});
