/**
 * A small, synchronous LangGraph-style runtime used by the simulators.
 *
 * It is a teaching model, not LangGraph itself. It copies the behaviour you
 * need to reason about in interviews:
 *  - state channels merged by reducers (overwrite / append / add_messages)
 *  - static edges, conditional edges and Command(goto, update)
 *  - interrupt(): the node stops; on resume the WHOLE node runs again from the
 *    top and interrupt() returns the resume value
 *  - one checkpoint per super-step, stored per thread_id
 *  - time travel: fork a new branch from any checkpoint with edited state
 *  - retry policies, recursion limits, nested subgraphs and stream events
 *
 * Simplification: one node runs per step (none of the lessons fan out).
 */

export const START = "__start__";
export const END = "__end__";

export type Reducer = "overwrite" | "append" | "messages";

export interface ChannelSpec {
  reducer?: Reducer;
  default?: () => unknown;
}

export interface ToolCall {
  id: string;
  name: string;
  args: Record<string, unknown>;
}

export interface Msg {
  id: string;
  role: "human" | "ai" | "tool" | "system";
  content: string;
  name?: string;
  toolCalls?: ToolCall[];
  toolCallId?: string;
}

export type State = Record<string, any>;

export class Command {
  goto?: string;
  update?: State;
  constructor(opts: { goto?: string; update?: State }) {
    this.goto = opts.goto;
    this.update = opts.update;
  }
}

export class InterruptSignal {
  payload: unknown;
  constructor(payload: unknown) {
    this.payload = payload;
  }
}

export class GraphRecursionError extends Error {}

export type NodeKind = "code" | "llm" | "tools" | "human" | "subgraph" | "middleware";

export interface NodeCtx<W = any> {
  /** Pause for a human. Returns the resume value when the node re-runs. */
  interrupt: (payload: unknown) => any;
  /** Shared "outside world" (ledger, CRM, refunds). Side effects land here. */
  world: W;
  threadId: string;
  /** How many times this node has started in this thread (shows re-runs). */
  attempt: number;
  runSubgraph: (spec: GraphSpec, input: State) => State;
  log: (text: string) => void;
}

export interface NodeSpec<W = any> {
  id: string;
  label?: string;
  kind?: NodeKind;
  note?: string;
  fn: (state: State, ctx: NodeCtx<W>) => State | Command | void;
  retry?: { maxAttempts: number };
  /** For drawing a nested graph inside the node. */
  sub?: GraphSpec;
}

export interface CondEdge {
  from: string;
  route: (state: State) => string;
  targets: string[];
  labels?: Record<string, string>;
}

export interface GraphSpec<W = any> {
  id: string;
  channels: Record<string, ChannelSpec>;
  nodes: NodeSpec<W>[];
  edges: [string, string][];
  cond?: CondEdge[];
  /** Command(goto) targets per node, for drawing dashed hand-off edges. */
  commandEnds?: Record<string, string[]>;
  layout: Record<string, { x: number; y: number }>;
  interruptBefore?: string[];
  recursionLimit?: number;
  checkpointer?: "memory" | "postgres" | "none";
}

export interface Checkpoint {
  id: string;
  step: number;
  values: State;
  next: string[];
  source: "input" | "loop" | "fork" | "resume";
  node?: string;
  update?: State;
  parentId?: string;
  interrupt?: { node: string; payload: unknown; static?: boolean };
  error?: string;
}

export type StreamEvent =
  | { mode: "updates"; ns: string; step: number; node: string; update: State }
  | { mode: "values"; ns: string; step: number; values: State }
  | { mode: "debug"; ns: string; step: number; type: "task" | "task_result" | "checkpoint"; node?: string; detail: string }
  | { mode: "custom"; ns: string; step: number; text: string };

let idCounter = 0;
export const uid = (p = "id") => `${p}_${(++idCounter).toString(36)}`;

const clone = <T,>(v: T): T => (v === undefined ? v : JSON.parse(JSON.stringify(v)));

/** add_messages: append, but a message with an existing id replaces it. */
function addMessages(current: Msg[] = [], update: Msg | Msg[]): Msg[] {
  const out = [...current];
  for (const m of Array.isArray(update) ? update : [update]) {
    const msg = { ...m, id: m.id ?? uid("msg") };
    const i = out.findIndex((x) => x.id === msg.id);
    if (i >= 0) out[i] = msg;
    else out.push(msg);
  }
  return out;
}

export function applyUpdate(spec: GraphSpec, values: State, update: State | undefined): State {
  const next = { ...values };
  if (!update) return next;
  for (const [key, val] of Object.entries(update)) {
    if (val === undefined) continue;
    const reducer = spec.channels[key]?.reducer ?? "overwrite";
    if (reducer === "append") next[key] = [...(next[key] ?? []), ...(Array.isArray(val) ? val : [val])];
    else if (reducer === "messages") next[key] = addMessages(next[key], val);
    else next[key] = val;
  }
  return next;
}

export function initialValues(spec: GraphSpec): State {
  const v: State = {};
  for (const [k, c] of Object.entries(spec.channels)) if (c.default) v[k] = c.default();
  return v;
}

interface ThreadData {
  checkpoints: Checkpoint[];
  headId: string | null;
  events: StreamEvent[];
  attempts: Record<string, number>;
  pendingResume?: { node: string; value: unknown };
  logs: string[];
}

export type RunStatus = "idle" | "running" | "interrupted" | "done" | "error";

export class Runtime<W = any> {
  threads = new Map<string, ThreadData>();
  spec: GraphSpec<W>;
  world: W;

  constructor(spec: GraphSpec<W>, world: W) {
    this.spec = spec;
    this.world = world;
  }

  private thread(id: string): ThreadData {
    let t = this.threads.get(id);
    if (!t) {
      t = { checkpoints: [], headId: null, events: [], attempts: {}, logs: [] };
      this.threads.set(id, t);
    }
    return t;
  }

  head(threadId: string): Checkpoint | undefined {
    const t = this.threads.get(threadId);
    if (!t || !t.headId) return undefined;
    return t.checkpoints.find((c) => c.id === t.headId);
  }

  history(threadId: string): Checkpoint[] {
    return this.threads.get(threadId)?.checkpoints ?? [];
  }

  events(threadId: string): StreamEvent[] {
    return this.threads.get(threadId)?.events ?? [];
  }

  logs(threadId: string): string[] {
    return this.threads.get(threadId)?.logs ?? [];
  }

  attempts(threadId: string): Record<string, number> {
    return this.threads.get(threadId)?.attempts ?? {};
  }

  status(threadId: string): RunStatus {
    const h = this.head(threadId);
    if (!h) return "idle";
    if (h.error) return "error";
    if (h.interrupt) return "interrupted";
    return h.next.length ? "running" : "done";
  }

  private entryNodes(): string[] {
    const fromStart = this.spec.edges.filter(([a]) => a === START).map(([, b]) => b);
    return fromStart.length ? fromStart : [this.spec.nodes[0].id];
  }

  private push(t: ThreadData, cp: Omit<Checkpoint, "id" | "parentId">): Checkpoint {
    const full: Checkpoint = { ...cp, id: uid("ckpt"), parentId: t.headId ?? undefined };
    t.checkpoints.push(full);
    t.headId = full.id;
    return full;
  }

  /**
   * invoke(input) on a thread. With an existing finished thread (and a
   * checkpointer) the input is merged into the saved state, like a new chat turn.
   */
  start(threadId: string, input: State, ns = ""): Checkpoint {
    const t = this.thread(threadId);
    const prev = this.spec.checkpointer === "none" ? undefined : this.head(threadId);
    const base = prev && !prev.interrupt ? prev.values : initialValues(this.spec);
    const values = applyUpdate(this.spec, base, clone(input));
    const step = prev ? prev.step + 1 : -1;
    const cp = this.push(t, { step, values, next: this.entryNodes(), source: "input", update: input });
    t.events.push({ mode: "values", ns, step, values: clone(values) });
    t.events.push({ mode: "debug", ns, step, type: "checkpoint", detail: `input → next: ${cp.next.join(", ")}` });
    return cp;
  }

  /** Command(resume=value): continue a paused thread. */
  resume(threadId: string, value: unknown) {
    const t = this.thread(threadId);
    const h = this.head(threadId);
    if (!h?.interrupt) throw new Error("Nothing to resume: this thread is not paused.");
    if (h.interrupt.static) {
      // interrupt_before: just continue past the breakpoint.
      this.push(t, { step: h.step, values: h.values, next: h.next, source: "resume", node: h.interrupt.node });
      (t as any).passBreakpoint = h.interrupt.node;
    } else {
      t.pendingResume = { node: h.interrupt.node, value };
      this.push(t, { step: h.step, values: h.values, next: h.next, source: "resume", node: h.interrupt.node });
    }
    t.events.push({ mode: "debug", ns: "", step: h.step, type: "checkpoint", detail: `resume ${JSON.stringify(value)}` });
  }

  /** Time travel: branch from an old checkpoint, optionally editing state. */
  fork(threadId: string, checkpointId: string, edit?: State) {
    const t = this.thread(threadId);
    const cp = t.checkpoints.find((c) => c.id === checkpointId);
    if (!cp) throw new Error("Unknown checkpoint");
    t.headId = cp.id;
    const values = edit ? applyUpdate(this.spec, cp.values, edit) : cp.values;
    // Like update_state(as_node=...): routing is re-evaluated on the edited state.
    const next = edit && cp.node && !this.spec.commandEnds?.[cp.node] ? this.nextFor(cp.node, values) : cp.next;
    this.push(t, { step: cp.step, values: clone(values), next, source: "fork", update: edit });
    t.pendingResume = undefined;
    t.events.push({ mode: "debug", ns: "", step: cp.step, type: "checkpoint", detail: `fork from step ${cp.step}` });
  }

  /** Where control goes after `nodeId` wrote, given the new state. */
  nextFor(nodeId: string, values: State): string[] {
    const cond = this.spec.cond?.find((c) => c.from === nodeId);
    if (cond) {
      const target = cond.route(clone(values));
      return target === END ? [] : [target];
    }
    return this.spec.edges.filter(([a, b]) => a === nodeId && b !== END).map(([, b]) => b);
  }

  /** Run one super-step. Returns the node that ran (or undefined). */
  step(threadId: string, ns = ""): string | undefined {
    const t = this.thread(threadId);
    const h = this.head(threadId);
    if (!h || !h.next.length || h.interrupt || h.error) return undefined;
    const nodeId = h.next[0];
    const node = this.spec.nodes.find((n) => n.id === nodeId);
    if (!node) throw new Error(`Unknown node ${nodeId}`);
    const step = h.step + 1;
    const limit = this.spec.recursionLimit ?? 25;

    if (step >= limit) {
      this.push(t, {
        step, values: h.values, next: [], source: "loop",
        error: `GraphRecursionError: Recursion limit of ${limit} reached without hitting a stop condition.`,
      });
      return undefined;
    }

    if (this.spec.interruptBefore?.includes(nodeId) && (t as any).passBreakpoint !== nodeId) {
      this.push(t, { step: h.step, values: h.values, next: h.next, source: "loop", interrupt: { node: nodeId, payload: `interrupt_before=["${nodeId}"]`, static: true } });
      t.events.push({ mode: "debug", ns, step, type: "task", node: nodeId, detail: "breakpoint before node" });
      return undefined;
    }
    (t as any).passBreakpoint = undefined;

    t.events.push({ mode: "debug", ns, step, type: "task", node: nodeId, detail: `start ${nodeId}` });

    const maxAttempts = node.retry?.maxAttempts ?? 1;
    let result: State | Command | void = undefined;
    let lastErr: unknown;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      t.attempts[nodeId] = (t.attempts[nodeId] ?? 0) + 1;
      const resume = t.pendingResume?.node === nodeId ? t.pendingResume : undefined;
      let resumeUsed = false;
      const ctx: NodeCtx<W> = {
        world: this.world,
        threadId,
        attempt: t.attempts[nodeId],
        log: (text) => {
          t.logs.push(`[${nodeId}] ${text}`);
          t.events.push({ mode: "custom", ns, step, text: `[${nodeId}] ${text}` });
        },
        interrupt: (payload) => {
          if (resume && !resumeUsed) {
            resumeUsed = true;
            return clone(resume.value);
          }
          throw new InterruptSignal(payload);
        },
        runSubgraph: (sub, input) => {
          const child = new Runtime(sub, this.world);
          const childNs = `${ns ? ns + "|" : ""}${nodeId}:${Math.random().toString(16).slice(2, 10)}`;
          child.start("sub", input, childNs);
          let guard = 0;
          while (child.step("sub", childNs) && guard++ < 100);
          for (const e of child.events("sub")) t.events.push({ ...e, ns: childNs } as StreamEvent);
          (t as any).lastSub = { nodeId, visited: child.history("sub").map((c) => c.node).filter(Boolean) };
          return child.head("sub")!.values;
        },
      };
      try {
        result = node.fn(clone(h.values), ctx);
        lastErr = undefined;
        break;
      } catch (e) {
        if (e instanceof InterruptSignal) {
          this.push(t, { step: h.step, values: h.values, next: h.next, source: "loop", interrupt: { node: nodeId, payload: e.payload } });
          t.events.push({ mode: "debug", ns, step, type: "task_result", node: nodeId, detail: "interrupt()" });
          return undefined;
        }
        lastErr = e;
        const msg = e instanceof Error ? e.message : String(e);
        t.events.push({ mode: "debug", ns, step, type: "task_result", node: nodeId, detail: `error (attempt ${attempt}/${maxAttempts}): ${msg}` });
        if (attempt < maxAttempts) ctx.log(`retrying after: ${msg}`);
      }
    }
    if (lastErr) {
      const msg = lastErr instanceof Error ? lastErr.message : String(lastErr);
      this.push(t, { step, values: h.values, next: [], source: "loop", node: nodeId, error: msg });
      return undefined;
    }
    t.pendingResume = undefined;

    let update: State | undefined;
    let goto: string | undefined;
    if (result instanceof Command) {
      update = result.update;
      goto = result.goto;
    } else if (result) update = result;

    const values = applyUpdate(this.spec, h.values, clone(update));
    let next: string[];
    try {
      next = goto ? (goto === END ? [] : [goto]) : this.nextFor(nodeId, values);
    } catch (e) {
      // A router that fails (bad label, missing key) fails the run, like LangGraph.
      this.push(t, { step, values, next: [], source: "loop", node: nodeId, update: clone(update) ?? {}, error: e instanceof Error ? e.message : String(e) });
      return undefined;
    }
    this.push(t, { step, values, next, source: "loop", node: nodeId, update: clone(update) ?? {} });
    t.events.push({ mode: "updates", ns, step, node: nodeId, update: clone(update) ?? {} });
    t.events.push({ mode: "values", ns, step, values: clone(values) });
    t.events.push({ mode: "debug", ns, step, type: "task_result", node: nodeId, detail: `wrote ${Object.keys(update ?? {}).join(", ") || "nothing"} → next: ${next.join(", ") || "END"}` });
    return nodeId;
  }

  /** Run until done, paused or failed. */
  run(threadId: string): RunStatus {
    let guard = 0;
    while (this.step(threadId) && guard++ < 200);
    return this.status(threadId);
  }

  lastSubgraph(threadId: string): { nodeId: string; visited: string[] } | undefined {
    return (this.threads.get(threadId) as any)?.lastSub;
  }

  /** Simulates a process restart: MemorySaver loses everything. */
  restartProcess() {
    if (this.spec.checkpointer !== "postgres") this.threads.clear();
    else for (const t of this.threads.values()) { t.attempts = {}; t.pendingResume = undefined; }
  }
}

export const msg = (role: Msg["role"], content: string, extra: Partial<Msg> = {}): Msg => ({
  id: uid("msg"), role, content, ...extra,
});
