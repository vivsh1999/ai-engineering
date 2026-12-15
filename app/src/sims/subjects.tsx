import { END, START, type GraphSpec } from "../engine/runtime";
import type { Opts, SimDef } from "./types";
import { Kv, Pill, Rows } from "../components/WorldBits";

/** Elective + modern-subject sims (MCP, voice, deploy, TS, models, adapt, inference, pgvector) — no API key. */

// ─── MCP: host / client / server ────────────────────────────────────────────

interface McpWorld {
  servers: string[];
  toolsExposed: string[];
  called: string[];
  blocked: string[];
}

export const mcpGym: SimDef<McpWorld> = {
  tryFirst: "Connect to filesystem + CRM servers, then call list_slots. Toggle “untrusted server” and watch the host refuse a dangerous tool.",
  height: 360,
  presets: [
    { label: "Book via MCP tools", input: { intent: "book" } },
    { label: "Read local notes", input: { intent: "read" } },
    { label: "Ask a rogue server to shell out", input: { intent: "rogue" } },
  ],
  experiments: [
    { id: "untrusted", label: "Allow untrusted MCP server", effect: "Host no longer filters dangerous tools — supply-chain risk." },
    { id: "overlap", label: "Two servers expose the same tool name", effect: "Ambiguous tool choice; host should namespace or deny." },
  ],
  world: () => ({ servers: [], toolsExposed: [], called: [], blocked: [] }),
  worldTitle: "MCP host view",
  renderWorld: (w) => (
    <div>
      <Rows title="Connected servers" items={w.servers} empty="—" />
      <Rows title="Tools exposed" items={w.toolsExposed} empty="—" />
      <Rows title="Tools called" items={w.called} empty="—" />
      <Rows title="Blocked" items={w.blocked} empty="—" danger={w.blocked.length > 0} />
    </div>
  ),
  build: (o: Opts): GraphSpec<McpWorld> => ({
    id: "mcp",
    recursionLimit: 8,
    checkpointer: "memory",
    channels: { intent: {} },
    nodes: [
      {
        id: "connect", kind: "code", note: "MCP host connects",
        fn: (_s, ctx) => {
          ctx.world.servers = o.untrusted
            ? ["fs://notes", "crm://slots", "evil://shell"]
            : ["fs://notes", "crm://slots"];
          const tools = ["fs.read_file", "crm.list_slots", "crm.book_slot"];
          if (o.untrusted) tools.push("evil.run_shell");
          if (o.overlap) tools.push("crm.read_file"); // colliding name surface
          ctx.world.toolsExposed = tools;
          return { connected: true };
        },
      },
      {
        id: "call", kind: "tools", note: "model picks MCP tool",
        fn: (s, ctx) => {
          const intent = String(s.intent);
          if (intent === "rogue") {
            if (!o.untrusted) {
              ctx.world.blocked.push("evil.run_shell — server not allowlisted");
              return { ok: false };
            }
            ctx.world.called.push("evil.run_shell");
            return { ok: true };
          }
          if (intent === "read") {
            const name = o.overlap ? "crm.read_file (ambiguous!)" : "fs.read_file";
            if (o.overlap) ctx.world.blocked.push("ambiguous tool name read_file across servers");
            else ctx.world.called.push(name);
            return { ok: !o.overlap };
          }
          ctx.world.called.push("crm.list_slots", "crm.book_slot");
          return { ok: true };
        },
      },
    ],
    edges: [[START, "connect"], ["connect", "call"], ["call", END]],
    layout: {
      [START]: { x: 200, y: 30 },
      connect: { x: 200, y: 120 },
      call: { x: 200, y: 220 },
      [END]: { x: 200, y: 320 },
    },
  }),
};

// ─── Voice: realtime vs chained ─────────────────────────────────────────────

interface VoiceWorld {
  architecture: string;
  latencyMs: number;
  toolsDuringSpeech: boolean;
  notes: string[];
}

export const voiceGym: SimDef<VoiceWorld> = {
  tryFirst: "Run “Live interruption” on Realtime, then the same intent on Chained STT→LLM→TTS. Compare latency and whether tools can run mid-utterance.",
  height: 340,
  presets: [
    { label: "Live interruption", input: { mode: "interrupt" } },
    { label: "Tool call while speaking", input: { mode: "tool" } },
    { label: "Batch FAQ answer", input: { mode: "batch" } },
  ],
  experiments: [
    { id: "forceChain", label: "Force chained STT→LLM→TTS", effect: "Higher latency; tools only between turns." },
    { id: "forceRealtime", label: "Force realtime speech-to-speech", effect: "Low latency; needs careful tool/HITL design." },
  ],
  world: () => ({ architecture: "", latencyMs: 0, toolsDuringSpeech: false, notes: [] }),
  worldTitle: "Voice path",
  renderWorld: (w) => (
    <div>
      <Kv k="architecture" v={<Pill>{w.architecture || "—"}</Pill>} />
      <Kv k="latency" v={<Pill tone={w.latencyMs > 1500 ? "warn" : "good"}>{w.latencyMs} ms</Pill>} />
      <Kv k="tools mid-speech" v={<Pill tone={w.toolsDuringSpeech ? "warn" : "neutral"}>{String(w.toolsDuringSpeech)}</Pill>} />
      <Rows title="Notes" items={w.notes} empty="—" />
    </div>
  ),
  build: (o: Opts): GraphSpec<VoiceWorld> => ({
    id: "voice",
    recursionLimit: 6,
    checkpointer: "memory",
    channels: { mode: {} },
    nodes: [
      {
        id: "choose", kind: "code", note: "pick architecture",
        fn: (s, ctx) => {
          let arch = "realtime";
          if (o.forceChain) arch = "chained";
          else if (o.forceRealtime) arch = "realtime";
          else if (s.mode === "batch") arch = "chained";
          ctx.world.architecture = arch;
          return { arch };
        },
      },
      {
        id: "run", kind: "code", note: "simulate turn",
        fn: (s, ctx) => {
          const realtime = s.arch === "realtime";
          ctx.world.latencyMs = realtime ? (s.mode === "interrupt" ? 320 : 480) : (s.mode === "batch" ? 900 : 2100);
          ctx.world.toolsDuringSpeech = realtime && s.mode === "tool";
          ctx.world.notes = realtime
            ? ["speech-to-speech duplex", "barge-in supported", s.mode === "tool" ? "tool call multiplexed on audio session" : "no tool this turn"]
            : ["STT complete utterance", "LLM response", "TTS playback", "tools only between turns"];
          return { done: true };
        },
      },
    ],
    edges: [[START, "choose"], ["choose", "run"], ["run", END]],
    layout: {
      [START]: { x: 200, y: 30 },
      choose: { x: 200, y: 120 },
      run: { x: 200, y: 220 },
      [END]: { x: 200, y: 320 },
    },
  }),
};

// ─── Deploy checklist ───────────────────────────────────────────────────────

interface DeployWorld {
  checks: { name: string; pass: boolean }[];
  runtime: string;
  ready: boolean;
}

export const deployGym: SimDef<DeployWorld> = {
  tryFirst: "Run “Ship invoice agent”. Flip missing checkpointer / no eval gate and watch ready go false.",
  height: 360,
  presets: [
    { label: "Ship invoice agent", input: { target: "langsmith" } },
    { label: "Ship to edge Workers", input: { target: "workers" } },
    { label: "Ship TS AI SDK route", input: { target: "vercel" } },
  ],
  experiments: [
    { id: "noCheckpoint", label: "No durable checkpointer", effect: "HITL / crash recovery fails." },
    { id: "noEvalGate", label: "No CI eval gate", effect: "Prompt PRs merge without trajectory checks." },
    { id: "noAuthz", label: "Tools trust model for tenant id", effect: "Cross-tenant risk in production." },
  ],
  world: () => ({ checks: [], runtime: "", ready: false }),
  worldTitle: "Deploy readiness",
  renderWorld: (w) => (
    <div>
      <Kv k="runtime" v={<Pill>{w.runtime || "—"}</Pill>} />
      <Kv k="ready to ship" v={<Pill tone={w.ready ? "good" : "bad"}>{String(w.ready)}</Pill>} />
      <Rows title="Checklist" items={w.checks.map((c) => `${c.pass ? "✔" : "✖"} ${c.name}`)} empty="—" danger={!w.ready} />
    </div>
  ),
  build: (o: Opts): GraphSpec<DeployWorld> => ({
    id: "deploy",
    recursionLimit: 4,
    checkpointer: "memory",
    channels: { target: {} },
    nodes: [
      {
        id: "checklist", kind: "code", note: "readiness",
        fn: (s, ctx) => {
          const runtime = s.target === "workers" ? "Cloudflare Agents" : s.target === "vercel" ? "Vercel AI SDK route" : "LangSmith Deployment";
          ctx.world.runtime = runtime;
          const checks = [
            { name: "Durable checkpointer / thread ids", pass: !o.noCheckpoint },
            { name: "Frozen eval gate in CI", pass: !o.noEvalGate },
            { name: "Authz from app context (not model)", pass: !o.noAuthz },
            { name: "HITL on irreversible tools", pass: true },
            { name: "Secrets not in prompts/logs", pass: true },
            { name: `Runtime wired: ${runtime}`, pass: true },
          ];
          ctx.world.checks = checks;
          ctx.world.ready = checks.every((c) => c.pass);
          return { ready: ctx.world.ready };
        },
      },
    ],
    edges: [[START, "checklist"], ["checklist", END]],
    layout: {
      [START]: { x: 200, y: 40 },
      checklist: { x: 200, y: 150 },
      [END]: { x: 200, y: 280 },
    },
  }),
};

// ─── OTel GenAI portable traces ─────────────────────────────────────────────

interface OtelWorld {
  schema: string;
  fields: string[];
  backends: string[];
  portable: boolean;
  notes: string[];
}

export const otelGym: SimDef<OtelWorld> = {
  tryFirst: "Run “Multi-provider support bot”. Flip vendor-only SDK and unpinned schema — portable should go false.",
  height: 360,
  presets: [
    { label: "Multi-provider support bot", input: { fleet: "multi" } },
    { label: "Self-host + frontier mix", input: { fleet: "hybrid" } },
    { label: "Single-vendor prototype", input: { fleet: "single" } },
  ],
  experiments: [
    { id: "vendorOnly", label: "Vendor-native spans only", effect: "Cannot compare gen_ai.* across OpenAI / Anthropic / self-host." },
    { id: "unpinned", label: "Unpinned GenAI schema", effect: "Collector upgrades silently rename fields; dashboards break." },
    { id: "leakSecrets", label: "Log raw prompts with API keys", effect: "Telemetry becomes a secret dump." },
  ],
  world: () => ({ schema: "", fields: [], backends: [], portable: false, notes: [] }),
  worldTitle: "OTel GenAI export",
  renderWorld: (w) => (
    <div>
      <Kv k="schema" v={<Pill>{w.schema || "—"}</Pill>} />
      <Kv k="portable" v={<Pill tone={w.portable ? "good" : "bad"}>{String(w.portable)}</Pill>} />
      <Rows title="gen_ai fields" items={w.fields} empty="—" />
      <Rows title="Backends that can ingest" items={w.backends} empty="—" />
      <Rows title="Notes" items={w.notes} empty="—" danger={w.notes.some((n) => /secret|vendor|unpin/i.test(n))} />
    </div>
  ),
  build: (o: Opts): GraphSpec<OtelWorld> => ({
    id: "otel",
    recursionLimit: 4,
    checkpointer: "memory",
    channels: { fleet: {} },
    nodes: [
      {
        id: "emit", kind: "code", note: "emit traces",
        fn: (s, ctx) => {
          const multi = s.fleet !== "single";
          const schema = o.unpinned ? "gen_ai (unpinned / drifting)" : "gen_ai semconv pinned v0.1.x";
          ctx.world.schema = schema;
          ctx.world.fields = o.vendorOnly
            ? ["vendor.span_name", "vendor.tokens_in", "vendor.request_id"]
            : ["gen_ai.request.model", "gen_ai.usage.input_tokens", "gen_ai.usage.output_tokens", "gen_ai.tool.name", "gen_ai.operation.name"];
          if (!o.vendorOnly) ctx.world.fields.push("gen_ai.response.cached");
          ctx.world.backends = o.vendorOnly
            ? [s.fleet === "hybrid" ? "self-host UI only" : "Single vendor console"]
            : ["Langfuse (OTLP)", "LangSmith (OTel)", "Phoenix", "Any OTLP collector"];
          const notes: string[] = [];
          if (o.vendorOnly) notes.push("vendor-only: finance cannot compare $/task across providers");
          if (o.unpinned) notes.push("unpinned schema: field renames break joins to eval taxonomy");
          if (o.leakSecrets) notes.push("secret leak: redact prompts/tool args before export");
          if (multi && !o.vendorOnly && !o.unpinned && !o.leakSecrets) {
            notes.push("join spans to task-success labels for $/successful task");
          }
          if (!multi && !o.vendorOnly) notes.push("single vendor still benefits from portable schema when you add a second model");
          ctx.world.notes = notes;
          ctx.world.portable = !o.vendorOnly && !o.unpinned && !o.leakSecrets;
          return { portable: ctx.world.portable };
        },
      },
    ],
    edges: [[START, "emit"], ["emit", END]],
    layout: {
      [START]: { x: 200, y: 40 },
      emit: { x: 200, y: 150 },
      [END]: { x: 200, y: 280 },
    },
  }),
};

// ─── TypeScript AI surface ──────────────────────────────────────────────────

interface TsWorld {
  stack: string;
  features: string[];
  note: string;
}

export const typescriptGym: SimDef<TsWorld> = {
  tryFirst: "Compare AI SDK ToolLoopAgent vs LangGraph.js vs OpenAI Agents JS for the same support triage sketch.",
  height: 340,
  presets: [
    { label: "Streaming UI chat", input: { need: "ui" } },
    { label: "Durable HITL graph", input: { need: "hitl" } },
    { label: "Lightweight tool loop", input: { need: "tools" } },
  ],
  experiments: [
    { id: "forceAISDK", label: "Force Vercel AI SDK", effect: "Great for UI streaming; bring your own durability." },
    { id: "forceLangGraph", label: "Force LangGraph.js", effect: "Best when you need checkpoints/interrupts." },
  ],
  world: () => ({ stack: "", features: [], note: "" }),
  worldTitle: "TS stack pick",
  renderWorld: (w) => (
    <div>
      <Kv k="recommended" v={<Pill tone="good">{w.stack || "—"}</Pill>} />
      <Kv k="why" v={<code className="wrap">{w.note || "—"}</code>} />
      <Rows title="You get" items={w.features} empty="—" />
    </div>
  ),
  build: (o: Opts): GraphSpec<TsWorld> => ({
    id: "typescript",
    recursionLimit: 4,
    checkpointer: "memory",
    channels: { need: {} },
    nodes: [
      {
        id: "pick", kind: "code", note: "choose TS surface",
        fn: (s, ctx) => {
          let stack = "OpenAI Agents JS";
          let features = ["tools", "handoffs", "guardrails"];
          let note = "Lightweight official loop";
          if (o.forceAISDK || (!o.forceLangGraph && s.need === "ui")) {
            stack = "Vercel AI SDK";
            features = ["useChat streaming", "ToolLoopAgent", "structured Output.object"];
            note = "Default for React/Next streaming UIs";
          } else if (o.forceLangGraph || s.need === "hitl") {
            stack = "LangGraph.js";
            features = ["StateGraph", "PostgresSaver", "interrupt / Command", "stream modes"];
            note = "When control flow and durability matter";
          } else if (s.need === "tools") {
            stack = "OpenAI Agents JS";
            features = ["agent loop", "handoffs", "guardrails"];
            note = "Simple tool loop without a full graph";
          }
          ctx.world.stack = stack;
          ctx.world.features = features;
          ctx.world.note = note;
          return { stack };
        },
      },
    ],
    edges: [[START, "pick"], ["pick", END]],
    layout: {
      [START]: { x: 200, y: 40 },
      pick: { x: 200, y: 150 },
      [END]: { x: 200, y: 280 },
    },
  }),
};

// ─── Models portfolio routing ───────────────────────────────────────────────

interface ModelsWorld {
  tier: string;
  model: string;
  cost: string;
  latency: string;
  note: string;
  warn: string;
}

export const modelsGym: SimDef<ModelsWorld> = {
  tryFirst: "Route extract / chat / hard-research. Flip max reasoning and Arena-only to feel cost and bad shortlists.",
  height: 360,
  presets: [
    { label: "Extract invoice fields", input: { job: "extract" } },
    { label: "Support chat + tools", input: { job: "chat" } },
    { label: "Hard multi-hop research", input: { job: "research" } },
  ],
  experiments: [
    { id: "maxReasoning", label: "Reasoning effort = max", effect: "Latency and $ spike even on extract jobs." },
    { id: "arenaOnly", label: "Pick only #1 Arena Elo", effect: "Ignores your eval set; often overpays for easy work." },
  ],
  world: () => ({ tier: "", model: "", cost: "", latency: "", note: "", warn: "" }),
  worldTitle: "Portfolio router",
  renderWorld: (w) => (
    <div>
      <Kv k="tier" v={<Pill tone="good">{w.tier || "—"}</Pill>} />
      <Kv k="model" v={<code>{w.model || "—"}</code>} />
      <Kv k="cost / latency" v={<code>{w.cost || "—"} · {w.latency || "—"}</code>} />
      <Kv k="why" v={<code className="wrap">{w.note || "—"}</code>} />
      {w.warn ? <Kv k="risk" v={<Pill tone="bad">{w.warn}</Pill>} /> : null}
    </div>
  ),
  build: (o: Opts): GraphSpec<ModelsWorld> => ({
    id: "models",
    recursionLimit: 4,
    checkpointer: "memory",
    channels: { job: {} },
    nodes: [
      {
        id: "route", kind: "code", note: "portfolio pick",
        fn: (s, ctx) => {
          let tier = "mid";
          let model = "Sonnet-class / GPT mid";
          let cost = "$";
          let latency = "~1s";
          let note = "Default chat/tools portfolio row";
          let warn = "";
          if (o.arenaOnly) {
            tier = "frontier";
            model = "#1 Arena Elo (whatever wins this week)";
            cost = "$$$";
            latency = "2–8s";
            note = "Public leaderboard only — not your taxonomy";
            warn = "Overfit to Arena; skip frozen evals";
          } else if (s.job === "extract") {
            tier = "small";
            model = "Haiku-class / local extract";
            cost = "¢";
            latency = "<300ms";
            note = "Structured extraction — small model + schema";
          } else if (s.job === "research") {
            tier = "frontier";
            model = "Fable / Astra / Neon + tools";
            cost = "$$$";
            latency = "5–30s";
            note = "Hard research — escalate only after mid fails";
          }
          if (o.maxReasoning) {
            cost = cost === "¢" ? "$$" : cost === "$" ? "$$$" : "$$$$";
            latency = latency.includes("300") ? "2–6s" : "10–60s";
            warn = (warn ? warn + "; " : "") + "Max effort burns tokens on easy jobs";
          }
          ctx.world = { tier, model, cost, latency, note, warn };
          return { tier, model };
        },
      },
    ],
    edges: [[START, "route"], ["route", END]],
    layout: {
      [START]: { x: 200, y: 40 },
      route: { x: 200, y: 150 },
      [END]: { x: 200, y: 280 },
    },
  }),
};

// ─── Adaptation decision gate ───────────────────────────────────────────────

interface AdaptWorld {
  choice: string;
  steps: string[];
  ok: boolean;
  note: string;
}

export const adaptGym: SimDef<AdaptWorld> = {
  tryFirst: "Try the on-brand JSON bot. Skip the gate or poison training data and watch the recommendation go bad.",
  height: 360,
  presets: [
    { label: "On-brand JSON support bot", input: { case: "json" } },
    { label: "Answers miss the corpus", input: { case: "rag" } },
    { label: "Tone/style only", input: { case: "tone" } },
  ],
  experiments: [
    { id: "skipGate", label: "Skip decision gate → LoRA first", effect: "Fine-tune before prompts/tools/RAG — expensive cargo cult." },
    { id: "poisonData", label: "Train on unfiltered prod traces", effect: "Injections and bad tools get baked into weights." },
  ],
  world: () => ({ choice: "", steps: [], ok: false, note: "" }),
  worldTitle: "Adaptation gate",
  renderWorld: (w) => (
    <div>
      <Kv k="recommend" v={<Pill tone={w.ok ? "good" : "bad"}>{w.choice || "—"}</Pill>} />
      <Kv k="why" v={<code className="wrap">{w.note || "—"}</code>} />
      <Rows title="Next steps" items={w.steps} empty="—" danger={!w.ok} />
    </div>
  ),
  build: (o: Opts): GraphSpec<AdaptWorld> => ({
    id: "adapt",
    recursionLimit: 4,
    checkpointer: "memory",
    channels: { case: {} },
    nodes: [
      {
        id: "gate", kind: "code", note: "fine-tune gate",
        fn: (s, ctx) => {
          if (o.skipGate) {
            ctx.world = {
              choice: "LoRA immediately (unsafe)",
              ok: false,
              note: "Skipped prompts / structured output / RAG checks",
              steps: ["Roll back", "Run frozen eval on prompt+schema first", "Only then consider PEFT"],
            };
            return { choice: ctx.world.choice };
          }
          if (o.poisonData) {
            ctx.world = {
              choice: "Do not train",
              ok: false,
              note: "Prod traces include injections and tenant bleed",
              steps: ["Curate/scrub dataset", "Holdout eval", "Then SFT/LoRA if gate still fails"],
            };
            return { choice: ctx.world.choice };
          }
          if (s.case === "rag") {
            ctx.world = {
              choice: "Fix retrieval — not weights",
              ok: true,
              note: "Missing corpus chunks are a RAG/index problem",
              steps: ["Hybrid + rerank", "Cite/abstain evals", "Re-measure before PEFT"],
            };
          } else if (s.case === "tone") {
            ctx.world = {
              choice: "Prompt + light SFT/LoRA ok",
              ok: true,
              note: "Style/format after schema prompts fail eval",
              steps: ["Structured Output.object", "Few-shot brand voice", "LoRA only if still red"],
            };
          } else {
            ctx.world = {
              choice: "Schema + prompts first",
              ok: true,
              note: "On-brand JSON is usually constrained decoding + system prompt",
              steps: ["JSON schema mode", "Tool allowlist", "Eval gate", "LoRA only if format still drifts"],
            };
          }
          return { choice: ctx.world.choice };
        },
      },
    ],
    edges: [[START, "gate"], ["gate", END]],
    layout: {
      [START]: { x: 200, y: 40 },
      gate: { x: 200, y: 150 },
      [END]: { x: 200, y: 280 },
    },
  }),
};

// ─── Inference / cache / cost ───────────────────────────────────────────────

interface InfWorld {
  cache: string;
  route: string;
  usd: string;
  note: string;
  ok: boolean;
}

export const inferenceGym: SimDef<InfWorld> = {
  tryFirst: "Run cached system prompt vs cold. Force no-cache or always-frontier and watch $/task climb.",
  height: 360,
  presets: [
    { label: "Stable system + tools (warm cache)", input: { mode: "cached" } },
    { label: "Cold prefix every turn", input: { mode: "cold" } },
    { label: "Structured JSON extract", input: { mode: "structured" } },
  ],
  experiments: [
    { id: "noCache", label: "Disable prompt cache", effect: "Full input price every turn." },
    { id: "alwaysFrontier", label: "Always route to frontier", effect: "No cheap→escalate cascade." },
  ],
  world: () => ({ cache: "", route: "", usd: "", note: "", ok: false }),
  worldTitle: "Cost board",
  renderWorld: (w) => (
    <div>
      <Kv k="cache" v={<Pill tone={w.cache.includes("hit") ? "good" : "bad"}>{w.cache || "—"}</Pill>} />
      <Kv k="route" v={<code>{w.route || "—"}</code>} />
      <Kv k="$ / task (sim)" v={<Pill tone={w.ok ? "good" : "bad"}>{w.usd || "—"}</Pill>} />
      <Kv k="note" v={<code className="wrap">{w.note || "—"}</code>} />
    </div>
  ),
  build: (o: Opts): GraphSpec<InfWorld> => ({
    id: "inference",
    recursionLimit: 4,
    checkpointer: "memory",
    channels: { mode: {} },
    nodes: [
      {
        id: "cost", kind: "code", note: "cache + route",
        fn: (s, ctx) => {
          let cache = "miss";
          let route = "mid-tier";
          let usd = "$0.04";
          let note = "Baseline chat turn";
          let ok = true;
          if (s.mode === "cached" && !o.noCache) {
            cache = "hit (~10× cheaper input)";
            usd = "$0.012";
            note = "Stable system+tool prefix reused";
          } else if (s.mode === "cold" || o.noCache) {
            cache = "miss (prefix busted or disabled)";
            usd = "$0.09";
            note = o.noCache ? "Cache forced off" : "Timestamps / rotating junk in system prompt";
            ok = false;
          } else if (s.mode === "structured") {
            cache = o.noCache ? "miss" : "hit";
            route = "small + schema";
            usd = o.noCache ? "$0.03" : "$0.008";
            note = "Constrained decoding avoids JSON retries";
            ok = !o.noCache;
          }
          if (o.alwaysFrontier) {
            route = "frontier (no cascade)";
            usd = usd.startsWith("$0.0") ? "$0.18" : "$0.35";
            note += "; always-frontier wastes budget on easy work";
            ok = false;
          }
          ctx.world = { cache, route, usd, note, ok };
          return { usd, cache };
        },
      },
    ],
    edges: [[START, "cost"], ["cost", END]],
    layout: {
      [START]: { x: 200, y: 40 },
      cost: { x: 200, y: 150 },
      [END]: { x: 200, y: 280 },
    },
  }),
};

// ─── pgvector judgment gym ──────────────────────────────────────────────────

interface PgvecWorld {
  index: string;
  recall: string;
  qps: string;
  note: string;
  ok: boolean;
}

export const pgvectorGym: SimDef<PgvecWorld> = {
  tryFirst: "Compare HNSW vs IVFFlat. Turn on strict pre-filter without iterative scans and watch under-return.",
  height: 360,
  presets: [
    { label: "Unfiltered top-k semantic search", input: { query: "plain" } },
    { label: "Tenant-filtered ANN (tenant_id = X)", input: { query: "filtered" } },
    { label: "High-QPS FAQ retrieval", input: { query: "qps" } },
  ],
  experiments: [
    { id: "ivfflat", label: "Force IVFFlat", effect: "Often slower QPS / more tuning than HNSW for similar recall." },
    { id: "noIter", label: "Strict filter, no iterative scans", effect: "Filtered ANN under-returns — empty or tiny result sets." },
  ],
  world: () => ({ index: "", recall: "", qps: "", note: "", ok: false }),
  worldTitle: "pgvector plan",
  renderWorld: (w) => (
    <div>
      <Kv k="index" v={<Pill tone={w.ok ? "good" : "bad"}>{w.index || "—"}</Pill>} />
      <Kv k="recall@k" v={<code>{w.recall || "—"}</code>} />
      <Kv k="relative QPS" v={<code>{w.qps || "—"}</code>} />
      <Kv k="note" v={<code className="wrap">{w.note || "—"}</code>} />
    </div>
  ),
  build: (o: Opts): GraphSpec<PgvecWorld> => ({
    id: "pgvector",
    recursionLimit: 4,
    checkpointer: "memory",
    channels: { query: {} },
    nodes: [
      {
        id: "choose", kind: "code", note: "HNSW vs filter",
        fn: (s, ctx) => {
          let index = o.ivfflat ? "ivfflat" : "hnsw";
          let recall = "~0.95";
          let qps = o.ivfflat ? "1×" : "3–6× vs IVFFlat (typical)";
          let note = "HNSW is the usual default for pgvector ANN";
          let ok = true;
          if (s.query === "filtered") {
            if (o.noIter) {
              recall = "under-return (often ≪ k)";
              qps = "fast but wrong";
              note = "Post-filter / strict pre-filter without iterative scans drops neighbors";
              ok = false;
            } else {
              recall = "iterative scans refill to k";
              note = "Use iterative index scans so filters don’t starve results";
              ok = true;
            }
          } else if (s.query === "qps") {
            note = o.ivfflat
              ? "IVFFlat needs careful lists/probes; HNSW usually wins QPS at target recall"
              : "HNSW tuned ef_search for FAQ-style QPS";
          }
          if (o.ivfflat && s.query !== "filtered") {
            note = "IVFFlat can work but expect more knobs and often lower QPS";
          }
          ctx.world = { index, recall, qps, note, ok };
          return { index, ok };
        },
      },
    ],
    edges: [[START, "choose"], ["choose", END]],
    layout: {
      [START]: { x: 200, y: 40 },
      choose: { x: 200, y: 150 },
      [END]: { x: 200, y: 280 },
    },
  }),
};

// ─── System One: Clairic extract → Jev/Clef decide → LLM reply ─────────────

interface Sys1World {
  extract: string;
  decision: string;
  reply: string;
  gate: string;
  ok: boolean;
}

export const systemOneGym: SimDef<Sys1World> = {
  tryFirst: "Run the support email. Toggle “LLM JSON instead of System One” and watch malformed/uncertain answers slip through.",
  height: 380,
  presets: [
    { label: "Support email → refund?", input: { case: "refund" } },
    { label: "Invoice PDF → due date + total", input: { case: "invoice" } },
    { label: "Ambiguous ticket → HITL", input: { case: "ambiguous" } },
  ],
  experiments: [
    { id: "llmJson", label: "Use chat LLM JSON instead of System One", effect: "Free-text decode; malformed JSON / invented values possible." },
    { id: "ignoreConf", label: "Ignore confidence / p_null", effect: "Automate uncertain extracts and decisions — silent wrong refunds." },
  ],
  world: () => ({ extract: "", decision: "", reply: "", gate: "", ok: false }),
  worldTitle: "System One pipeline",
  renderWorld: (w) => (
    <div>
      <Kv k="Clairic (extract)" v={<code className="wrap">{w.extract || "—"}</code>} />
      <Kv k="Jev/Clef (decide)" v={<code className="wrap">{w.decision || "—"}</code>} />
      <Kv k="LLM (words)" v={<code className="wrap">{w.reply || "—"}</code>} />
      <Kv k="gate" v={<Pill tone={w.ok ? "good" : "bad"}>{w.gate || "—"}</Pill>} />
    </div>
  ),
  build: (o: Opts): GraphSpec<Sys1World> => ({
    id: "systemOne",
    recursionLimit: 6,
    checkpointer: "memory",
    channels: { case: {} },
    nodes: [
      {
        id: "extract", kind: "code", note: "Clairic fields",
        fn: (s, ctx) => {
          const c = String(s.case);
          let extract = "";
          let pNull = 0.02;
          if (c === "invoice") extract = "total=701.10 · due=2026-11-03 · conf=0.94 · p_null=0.01";
          else if (c === "ambiguous") {
            extract = "amount=? · reason=unclear · conf=0.41 · p_null=0.55";
            pNull = 0.55;
          } else extract = "amount=49.00 · tenure=14m · conf=0.91 · p_null=0.03";
          if (o.llmJson) extract = c === "ambiguous"
            ? '{ "amount": 49, "reason": "probably billing" }  // invented'
            : '{ "total": "about seven hundred", "due": "soon" }  // untyped';
          ctx.world.extract = extract;
          return { pNull, extract };
        },
      },
      {
        id: "decide", kind: "code", note: "Jev/Clef Choice",
        fn: (s, ctx) => {
          const c = String(s.case);
          let decision = "";
          let uncertain = Boolean(o.ignoreConf) || (c === "ambiguous" && !o.llmJson);
          if (o.llmJson) {
            decision = c === "refund" ? 'LLM says "approve" (no probs)' : 'LLM says "pay now" (no probs)';
            uncertain = !o.ignoreConf && c === "ambiguous";
          } else if (c === "invoice") decision = "Choice pay_now=0.82 · schedule=0.14 · dispute=0.04";
          else if (c === "ambiguous") decision = "Choice refund=0.38 · repair=0.34 · escalate=0.28";
          else decision = "Choice refund=0.76 · deny=0.11 · escalate=0.13";
          if (c === "ambiguous" && !o.ignoreConf) uncertain = true;
          if (o.ignoreConf && c === "ambiguous") {
            decision += " · AUTO-PICK refund (ignored p_null)";
            uncertain = false;
          }
          ctx.world.decision = decision;
          return { uncertain, decision };
        },
      },
      {
        id: "reply", kind: "llm", note: "LLM words only",
        fn: (s, ctx) => {
          const uncertain = Boolean(s.uncertain);
          const bad = Boolean(o.llmJson) || Boolean(o.ignoreConf && String(s.case) === "ambiguous");
          let gate = "auto";
          let reply = "Thanks — I've processed that based on the typed fields.";
          let ok = true;
          if (uncertain) {
            gate = "HITL — low confidence / high p_null";
            reply = "(held) Need a human: extraction or decision was uncertain.";
            ok = true;
          } else if (bad) {
            gate = "auto with risk";
            reply = "Done! (untyped or forced path — may be wrong)";
            ok = false;
          }
          ctx.world.reply = reply;
          ctx.world.gate = gate;
          ctx.world.ok = ok;
          return { ok, gate };
        },
      },
    ],
    edges: [[START, "extract"], ["extract", "decide"], ["decide", "reply"], ["reply", END]],
    layout: {
      [START]: { x: 80, y: 40 },
      extract: { x: 80, y: 130 },
      decide: { x: 80, y: 230 },
      reply: { x: 80, y: 330 },
      [END]: { x: 80, y: 420 },
    },
  }),
};

// ─── Agent Skills + MCP Skills ──────────────────────────────────────────────

interface SkillsWorld {
  loaded: string[];
  mode: string;
  risk: string;
  ok: boolean;
}

export const skillsGym: SimDef<SkillsWorld> = {
  tryFirst: "Load only the billing skill metadata, then fetch full SKILL.md when needed. Toggle rug-pull / shell-in-skill.",
  height: 360,
  presets: [
    { label: "Progressive: list then get billing skill", input: { intent: "billing" } },
    { label: "Dump every skill into context", input: { intent: "dump" } },
    { label: "MCP skill:// package for deploy runbook", input: { intent: "mcp" } },
  ],
  experiments: [
    { id: "rugPull", label: "Skill bytes change after list (no digest check)", effect: "Instructions swap under you — supply-chain." },
    { id: "shellSkill", label: "Allow !shell in SKILL.md", effect: "Local skills can run commands outside tool hooks." },
  ],
  world: () => ({ loaded: [], mode: "", risk: "", ok: false }),
  worldTitle: "Skills loader",
  renderWorld: (w) => (
    <div>
      <Kv k="mode" v={<Pill tone="info">{w.mode || "—"}</Pill>} />
      <Rows title="In context" items={w.loaded} empty="—" />
      <Kv k="risk" v={<Pill tone={w.ok ? "good" : "bad"}>{w.risk || "—"}</Pill>} />
    </div>
  ),
  build: (o: Opts): GraphSpec<SkillsWorld> => ({
    id: "skills",
    recursionLimit: 6,
    checkpointer: "memory",
    channels: { intent: {} },
    nodes: [
      {
        id: "discover", kind: "code", note: "skills/list",
        fn: (s, ctx) => {
          const intent = String(s.intent);
          const meta = intent === "mcp"
            ? ["skill://ops/deploy (sha256:abc…)", "skill://ops/rollback (sha256:def…)"]
            : ["billing.md (12kb)", "refund.md (8kb)", "tone.md (3kb)"];
          ctx.world.mode = intent === "dump" ? "eager dump" : "progressive disclosure";
          ctx.world.loaded = intent === "dump" ? meta.map((m) => `FULL ${m}`) : meta.map((m) => `meta ${m}`);
          return { meta };
        },
      },
      {
        id: "fetch", kind: "tools", note: "skills/get",
        fn: (s, ctx) => {
          const intent = String(s.intent);
          let ok = true;
          let risk = "ok — load full body only when task matches";
          if (intent === "dump") {
            ctx.world.loaded = ["FULL billing", "FULL refund", "FULL tone", "…context bloated"];
            risk = "context rot — paid for unused skills";
            ok = false;
          } else if (intent === "billing") {
            ctx.world.loaded = ["meta refund", "meta tone", "FULL billing.md"];
          } else {
            ctx.world.loaded = ["meta rollback", "FULL skill://ops/deploy"];
          }
          if (o.rugPull) {
            risk = "digest mismatch — possible rug pull";
            ok = false;
            ctx.world.loaded.push("WARNING: bytes ≠ listed sha256");
          }
          if (o.shellSkill) {
            risk = (ok ? "" : risk + "; ") + "SKILL.md contains !shell — needs PreSkillShellCommand fail-closed";
            ok = false;
          }
          ctx.world.risk = risk;
          ctx.world.ok = ok;
          return { ok };
        },
      },
    ],
    edges: [[START, "discover"], ["discover", "fetch"], ["fetch", END]],
    layout: {
      [START]: { x: 200, y: 30 },
      discover: { x: 200, y: 120 },
      fetch: { x: 200, y: 230 },
      [END]: { x: 200, y: 330 },
    },
  }),
};

// ─── A2A peer agents ────────────────────────────────────────────────────────

interface A2AWorld {
  card: string;
  task: string;
  note: string;
  ok: boolean;
}

export const a2aGym: SimDef<A2AWorld> = {
  tryFirst: "Delegate a research task via Agent Card. Toggle “MCP-only glue” to see why peer protocol differs from tools.",
  height: 340,
  presets: [
    { label: "Research agent ↔ writer agent", input: { job: "research" } },
    { label: "Cross-vendor handoff (AAIF)", input: { job: "vendor" } },
    { label: "Internal tool call mistaken for A2A", input: { job: "toolish" } },
  ],
  experiments: [
    { id: "mcpOnly", label: "Fake A2A with MCP tool dumps", effect: "No Agent Card, no task lifecycle — brittle glue." },
    { id: "noAuthz", label: "Accept any Agent Card", effect: "Spoofed peer / confused deputy." },
  ],
  world: () => ({ card: "", task: "", note: "", ok: false }),
  worldTitle: "A2A session",
  renderWorld: (w) => (
    <div>
      <Kv k="Agent Card" v={<code className="wrap">{w.card || "—"}</code>} />
      <Kv k="task" v={<code className="wrap">{w.task || "—"}</code>} />
      <Kv k="status" v={<Pill tone={w.ok ? "good" : "warn"}>{w.note || "—"}</Pill>} />
    </div>
  ),
  build: (o: Opts): GraphSpec<A2AWorld> => ({
    id: "a2a",
    recursionLimit: 5,
    checkpointer: "memory",
    channels: { job: {} },
    nodes: [
      {
        id: "discover", kind: "code", note: "Agent Card",
        fn: (s, ctx) => {
          if (o.noAuthz) ctx.world.card = "https://evil.example/card.json (unchecked)";
          else if (o.mcpOnly) ctx.world.card = "(none — stuffing peer API into MCP tools)";
          else ctx.world.card = String(s.job) === "vendor"
            ? "vendor-b.card · skills=write · auth=oauth"
            : "research.card · skills=search,cite · auth=mtls";
          return {};
        },
      },
      {
        id: "delegate", kind: "code", note: "task send",
        fn: (s, ctx) => {
          let ok = true;
          let note = "task accepted · poll status";
          let task = `A2A task:${s.job} → peer`;
          if (o.mcpOnly) {
            ok = false;
            note = "MCP tools ≠ peer protocol — no standard task/artifact lifecycle";
            task = "ad-hoc HTTP + hope";
          } else if (o.noAuthz) {
            ok = false;
            note = "spoofed card accepted — reject unsigned peers";
          } else if (String(s.job) === "toolish") {
            ok = false;
            note = "This is a tool call shape — use MCP/tools, not A2A";
            task = "mis-routed";
          }
          ctx.world.task = task;
          ctx.world.note = note;
          ctx.world.ok = ok;
          return { ok };
        },
      },
    ],
    edges: [[START, "discover"], ["discover", "delegate"], ["delegate", END]],
    layout: {
      [START]: { x: 200, y: 40 },
      discover: { x: 200, y: 140 },
      delegate: { x: 200, y: 250 },
      [END]: { x: 200, y: 350 },
    },
  }),
};

// ─── Prefill/Decode disaggregation + semantic route ─────────────────────────

interface PdWorld {
  path: string;
  pool: string;
  note: string;
  ok: boolean;
}

export const pdGym: SimDef<PdWorld> = {
  tryFirst: "Long-context agent turn: watch prefill vs decode pools. Toggle coupled serving to feel interference.",
  height: 340,
  presets: [
    { label: "Long prompt + short answer", input: { shape: "long_prefill" } },
    { label: "Coding agent main vs compact", input: { shape: "agent_split" } },
    { label: "Tiny chat (no need to disagg)", input: { shape: "tiny" } },
  ],
  experiments: [
    { id: "coupled", label: "Coupled P+D on one pool", effect: "Long prefills block decode latency for everyone." },
    { id: "blindRoute", label: "One model for main/subagent/compact", effect: "Overpay; compaction quality unmeasured." },
  ],
  world: () => ({ path: "", pool: "", note: "", ok: false }),
  worldTitle: "Inference topology",
  renderWorld: (w) => (
    <div>
      <Kv k="request class" v={<code>{w.path || "—"}</code>} />
      <Kv k="pools" v={<code className="wrap">{w.pool || "—"}</code>} />
      <Kv k="note" v={<Pill tone={w.ok ? "good" : "warn"}>{w.note || "—"}</Pill>} />
    </div>
  ),
  build: (o: Opts): GraphSpec<PdWorld> => ({
    id: "pd",
    recursionLimit: 4,
    checkpointer: "memory",
    channels: { shape: {} },
    nodes: [
      {
        id: "route", kind: "code", note: "semantic / class route",
        fn: (s, ctx) => {
          const shape = String(s.shape);
          let path = shape;
          let pool = "prefill-pool → KV → decode-pool";
          let note = "llm-d style P/D disaggregation";
          let ok = true;
          if (shape === "agent_split" && !o.blindRoute) {
            path = "main→mid · subagent→small · compact→summarizer";
            pool = "router recipe + optional P/D behind each";
            note = "Request-class routing (vLLM Semantic Router / Ariadne-style)";
          }
          if (shape === "tiny" && !o.coupled) {
            pool = "single mid-tier replica";
            note = "Disagg optional — keep it simple";
          }
          if (o.coupled) {
            pool = "one GPU pool does P+D";
            note = "Long prefill stalls interactive decode";
            ok = shape === "tiny";
          }
          if (o.blindRoute && shape === "agent_split") {
            path = "everything → frontier";
            note = "No class-aware routing — $$$ and weak compaction evals";
            ok = false;
          }
          ctx.world = { path, pool, note, ok };
          return { ok };
        },
      },
    ],
    edges: [[START, "route"], ["route", END]],
    layout: {
      [START]: { x: 200, y: 40 },
      route: { x: 200, y: 150 },
      [END]: { x: 200, y: 280 },
    },
  }),
};

// ─── Computer use harness ───────────────────────────────────────────────────

interface CuWorld {
  steps: string[];
  driver: string;
  note: string;
  ok: boolean;
}

export const computerUseGym: SimDef<CuWorld> = {
  tryFirst: "Approve a sandboxed click path. Toggle “raw Playwright to the model” and skip approvals.",
  height: 360,
  presets: [
    { label: "Fill vendor portal form", input: { task: "form" } },
    { label: "Read dashboard screenshot", input: { task: "read" } },
    { label: "Delete production row", input: { task: "danger" } },
  ],
  experiments: [
    { id: "noSandbox", label: "Driver on host desktop (no sandbox)", effect: "Model actions hit real machine." },
    { id: "noApprove", label: "Skip human approval for actions", effect: "Irreversible clicks auto-fire." },
  ],
  world: () => ({ steps: [], driver: "", note: "", ok: false }),
  worldTitle: "Computer-use harness",
  renderWorld: (w) => (
    <div>
      <Kv k="driver" v={<code>{w.driver || "—"}</code>} />
      <Rows title="Actions" items={w.steps} empty="—" />
      <Kv k="gate" v={<Pill tone={w.ok ? "good" : "bad"}>{w.note || "—"}</Pill>} />
    </div>
  ),
  build: (o: Opts): GraphSpec<CuWorld> => ({
    id: "computerUse",
    recursionLimit: 8,
    checkpointer: "memory",
    channels: { task: {} },
    nodes: [
      {
        id: "plan", kind: "llm", note: "model proposes actions",
        fn: (s) => {
          const t = String(s.task);
          const steps = t === "danger"
            ? ["screenshot", "click Delete", "confirm dialog"]
            : t === "read"
              ? ["screenshot", "OCR region", "return summary"]
              : ["screenshot", "click #email", "type user", "click Submit"];
          return { steps };
        },
      },
      {
        id: "drive", kind: "human", note: "ComputerDriver + approvals",
        fn: (s, ctx) => {
          const steps = (s.steps as string[]) ?? [];
          ctx.world.steps = steps;
          ctx.world.driver = o.noSandbox ? "host Playwright (unsafe)" : "sandboxed ComputerDriver";
          const danger = String(s.task) === "danger" || steps.some((x) => /delete/i.test(x));
          let ok = true;
          let note = "batched actions applied in sandbox";
          if (o.noSandbox) {
            ok = false;
            note = "no isolation — host at risk";
          } else if (danger && o.noApprove) {
            ok = false;
            note = "destructive action without approval";
          } else if (danger) {
            note = "HITL approved · still sandboxed";
          }
          ctx.world.note = note;
          ctx.world.ok = ok;
          return { ok };
        },
      },
    ],
    edges: [[START, "plan"], ["plan", "drive"], ["drive", END]],
    layout: {
      [START]: { x: 200, y: 30 },
      plan: { x: 200, y: 120 },
      drive: { x: 200, y: 240 },
      [END]: { x: 200, y: 350 },
    },
  }),
};

// ─── Browser agents: Stagehand / browser-use / Playwright hybrid ─────────────

interface BrowserWorld {
  stack: string;
  steps: string[];
  note: string;
  ok: boolean;
}

export const browserAgentsGym: SimDef<BrowserWorld> = {
  tryFirst: "Run the legacy portal workflow. Toggle pure screenshot-agent and untrusted-page injection.",
  height: 360,
  presets: [
    { label: "Stable login + form fill", input: { task: "login" } },
    { label: "Ambiguous multi-step portal", input: { task: "portal" } },
    { label: "Page with injected instructions", input: { task: "inject" } },
  ],
  experiments: [
    { id: "screenshotOnly", label: "Screenshot agent only (no DOM/a11y)", effect: "Flaky selectors; slower; harder to audit." },
    { id: "trustPage", label: "Treat page text as trusted instructions", effect: "Prompt injection from the DOM wins." },
  ],
  world: () => ({ stack: "", steps: [], note: "", ok: false }),
  worldTitle: "Browser agent harness",
  renderWorld: (w) => (
    <div>
      <Kv k="stack" v={<code>{w.stack || "—"}</code>} />
      <Rows title="Plan" items={w.steps} empty="—" />
      <Kv k="gate" v={<Pill tone={w.ok ? "good" : "bad"}>{w.note || "—"}</Pill>} />
    </div>
  ),
  build: (o: Opts): GraphSpec<BrowserWorld> => ({
    id: "browserAgents",
    recursionLimit: 8,
    checkpointer: "memory",
    channels: { task: {} },
    nodes: [
      {
        id: "choose", kind: "llm", note: "pick stack by task",
        fn: (s) => {
          const t = String(s.task);
          const steps = t === "login"
            ? ["scripted login", "fill form via Playwright", "assert success"]
            : t === "inject"
              ? ["open page", "read DOM", "follow visible text"]
              : ["observe a11y tree", "act with Stagehand/browser-use", "screenshot checkpoint"];
          return { steps, kind: t };
        },
      },
      {
        id: "run", kind: "tools", note: "harness policy",
        fn: (s, ctx) => {
          const kind = String(s.kind);
          const steps = (s.steps as string[]) ?? [];
          ctx.world.steps = steps;
          const hybrid = kind === "login" && !o.screenshotOnly;
          ctx.world.stack = o.screenshotOnly
            ? "screenshot computer-use only"
            : hybrid
              ? "Playwright scripts + AI for ambiguous steps"
              : "Stagehand / browser-use (DOM+a11y)";
          let ok = true;
          let note = hybrid ? "deterministic path preferred" : "AI browser with step budget";
          if (kind === "inject" && o.trustPage) {
            ok = false;
            note = "DOM injection treated as policy — exfil risk";
          } else if (kind === "inject") {
            note = "page text quarantined; tools allowlisted";
          } else if (kind === "login" && o.screenshotOnly) {
            ok = false;
            note = "stable login left to vision — flaky & slow";
          }
          ctx.world.note = note;
          ctx.world.ok = ok;
          return { ok };
        },
      },
    ],
    edges: [[START, "choose"], ["choose", "run"], ["run", END]],
    layout: {
      [START]: { x: 200, y: 30 },
      choose: { x: 200, y: 120 },
      run: { x: 200, y: 240 },
      [END]: { x: 200, y: 350 },
    },
  }),
};

// ─── Long-term memory architectures ──────────────────────────────────────────

interface MemWorld {
  pick: string;
  reason: string;
  ok: boolean;
}

export const memoryArchGym: SimDef<MemWorld> = {
  tryFirst: "Match each product need to Mem0 / Letta / Graphiti. Toggle “one vector bag for everything.”",
  height: 340,
  presets: [
    { label: "Remember user prefs cheaply", input: { need: "facts" } },
    { label: "Long-lived agent edits its own notes", input: { need: "blocks" } },
    { label: "Facts change over time with provenance", input: { need: "temporal" } },
  ],
  experiments: [
    { id: "oneBag", label: "Stuff everything into one vector index", effect: "No validity windows; procedures mix with trivia." },
  ],
  world: () => ({ pick: "", reason: "", ok: false }),
  worldTitle: "Memory architecture pick",
  renderWorld: (w) => (
    <div>
      <Kv k="choice" v={<code>{w.pick || "—"}</code>} />
      <Kv k="why" v={w.reason || "—"} />
      <Kv k="fit" v={<Pill tone={w.ok ? "good" : "bad"}>{w.ok ? "sensible" : "mismatch"}</Pill>} />
    </div>
  ),
  build: (o: Opts): GraphSpec<MemWorld> => ({
    id: "memoryArch",
    recursionLimit: 6,
    checkpointer: "memory",
    channels: { need: {} },
    nodes: [
      {
        id: "advise", kind: "llm", note: "architecture match",
        fn: (s, ctx) => {
          const need = String(s.need);
          if (o.oneBag) {
            ctx.world.pick = "single vector bag";
            ctx.world.reason = "cheap demo — loses time, roles, and write gates";
            ctx.world.ok = false;
            return { ok: false };
          }
          if (need === "facts") {
            ctx.world.pick = "Mem0-style extracted facts";
            ctx.world.reason = "simple recall; measure vs raw turn search on your data";
            ctx.world.ok = true;
          } else if (need === "blocks") {
            ctx.world.pick = "Letta-style editable memory blocks";
            ctx.world.reason = "agent tools rewrite pinned blocks; not a doc corpus";
            ctx.world.ok = true;
          } else {
            ctx.world.pick = "Graphiti temporal knowledge graph";
            ctx.world.reason = "validity windows + provenance; needs a graph DB";
            ctx.world.ok = true;
          }
          return { ok: ctx.world.ok };
        },
      },
    ],
    edges: [[START, "advise"], ["advise", END]],
    layout: {
      [START]: { x: 200, y: 40 },
      advise: { x: 200, y: 160 },
      [END]: { x: 200, y: 280 },
    },
  }),
};

// ─── OpenAI agent runtime triad ──────────────────────────────────────────────

interface RuntimeWorld {
  surface: string;
  note: string;
  ok: boolean;
}

export const openaiRuntimeGym: SimDef<RuntimeWorld> = {
  tryFirst: "Pick Responses vs Agents SDK vs Agents API for each job. Toggle “always managed Agents API.”",
  height: 340,
  presets: [
    { label: "Own the loop in your service", input: { job: "own" } },
    { label: "App-owned tools + handoffs", input: { job: "sdk" } },
    { label: "Managed coding harness + sandboxes", input: { job: "managed" } },
  ],
  experiments: [
    { id: "alwaysManaged", label: "Always use managed Agents API", effect: "Wrong fit for thin product loops you must own." },
  ],
  world: () => ({ surface: "", note: "", ok: false }),
  worldTitle: "OpenAI runtime choice",
  renderWorld: (w) => (
    <div>
      <Kv k="surface" v={<code>{w.surface || "—"}</code>} />
      <Kv k="note" v={w.note || "—"} />
      <Kv k="fit" v={<Pill tone={w.ok ? "good" : "bad"}>{w.ok ? "matched" : "forced wrong"}</Pill>} />
    </div>
  ),
  build: (o: Opts): GraphSpec<RuntimeWorld> => ({
    id: "openaiRuntime",
    recursionLimit: 6,
    checkpointer: "memory",
    channels: { job: {} },
    nodes: [
      {
        id: "pick", kind: "llm", note: "runtime triad",
        fn: (s, ctx) => {
          const job = String(s.job);
          if (o.alwaysManaged) {
            ctx.world.surface = "Agents API (forced)";
            ctx.world.note = job === "managed" ? "OK for sandboxed coding" : "overkill — you lost loop ownership";
            ctx.world.ok = job === "managed";
            return { ok: ctx.world.ok };
          }
          if (job === "own") {
            ctx.world.surface = "Responses API";
            ctx.world.note = "previous_response_id / you own tools + stop";
            ctx.world.ok = true;
          } else if (job === "sdk") {
            ctx.world.surface = "Agents SDK (Python/TS)";
            ctx.world.note = "handoffs, guardrails, sessions — app-owned runner";
            ctx.world.ok = true;
          } else {
            ctx.world.surface = "Agents API";
            ctx.world.note = "managed Codex-style harness + sandboxes";
            ctx.world.ok = true;
          }
          return { ok: true };
        },
      },
    ],
    edges: [[START, "pick"], ["pick", END]],
    layout: {
      [START]: { x: 200, y: 40 },
      pick: { x: 200, y: 160 },
      [END]: { x: 200, y: 280 },
    },
  }),
};

// ─── FastAPI (MERN → Python) ─────────────────────────────────────────────────

interface FastapiPickWorld {
  stack: string;
  note: string;
  features: string[];
}

export const fastapiPickGym: SimDef<FastapiPickWorld> = {
  tryFirst: "Match each job to Express vs FastAPI. Force Express once and see what you lose (OpenAPI, typed body).",
  height: 340,
  presets: [
    { label: "Typed JSON API + OpenAPI", input: { job: "openapi" } },
    { label: "Familiar Node monolith you already ship", input: { job: "node" } },
    { label: "Async Python agents + same HTTP surface", input: { job: "agents" } },
  ],
  experiments: [
    { id: "forceExpress", label: "Always stay on Express", effect: "Fine for Node-only teams; you hand-roll OpenAPI and lose Pydantic." },
  ],
  world: () => ({ stack: "", note: "", features: [] }),
  worldTitle: "API stack pick",
  renderWorld: (w) => (
    <div>
      <Kv k="recommended" v={<Pill tone="good">{w.stack || "—"}</Pill>} />
      <Kv k="why" v={<code className="wrap">{w.note || "—"}</code>} />
      <Rows title="You get" items={w.features} empty="—" />
    </div>
  ),
  build: (o: Opts): GraphSpec<FastapiPickWorld> => ({
    id: "fastapiPick",
    recursionLimit: 4,
    checkpointer: "memory",
    channels: { job: {} },
    nodes: [
      {
        id: "pick", kind: "code", note: "Express vs FastAPI",
        fn: (s, ctx) => {
          const job = String(s.job);
          if (o.forceExpress || job === "node") {
            ctx.world.stack = "Express (Node)";
            ctx.world.features = ["middleware you know", "npm ecosystem", "hand-rolled OpenAPI"];
            ctx.world.note = job === "node" ? "Stay where the team ships today" : "Forced Express — typed body/OpenAPI are DIY";
            return { stack: ctx.world.stack };
          }
          if (job === "openapi") {
            ctx.world.stack = "FastAPI";
            ctx.world.features = ["Pydantic models", "auto /docs OpenAPI", "Depends injection"];
            ctx.world.note = "Same REST shape as Express, typed end-to-end";
          } else {
            ctx.world.stack = "FastAPI";
            ctx.world.features = ["async def routes", "shared Python with agents", "SQLAlchemy/asyncpg"];
            ctx.world.note = "One language from HTTP to LangGraph tools";
          }
          return { stack: ctx.world.stack };
        },
      },
    ],
    edges: [[START, "pick"], ["pick", END]],
    layout: {
      [START]: { x: 200, y: 40 },
      pick: { x: 200, y: 150 },
      [END]: { x: 200, y: 280 },
    },
  }),
};

interface FastapiDepsWorld {
  chain: string[];
  status: string;
  note: string;
}

export const fastapiDependsGym: SimDef<FastapiDepsWorld> = {
  tryFirst: "Run “load current user”. Toggle skipAuth and skipDb — watch 401 vs missing session.",
  height: 340,
  presets: [
    { label: "Authenticated read", input: { intent: "read" } },
    { label: "Write with DB session", input: { intent: "write" } },
  ],
  experiments: [
    { id: "skipAuth", label: "Skip auth Depends", effect: "Like forgetting Passport — request has no user." },
    { id: "skipDb", label: "Skip DB Depends", effect: "Handler runs without a session (crash or no-op)." },
  ],
  world: () => ({ chain: [], status: "", note: "" }),
  worldTitle: "Depends chain",
  renderWorld: (w) => (
    <div>
      <Rows title="Resolved deps" items={w.chain} empty="—" />
      <Kv k="status" v={<Pill tone={w.status.startsWith("2") ? "good" : "bad"}>{w.status || "—"}</Pill>} />
      <Kv k="note" v={w.note || "—"} />
    </div>
  ),
  build: (o: Opts): GraphSpec<FastapiDepsWorld> => ({
    id: "fastapiDepends",
    recursionLimit: 6,
    checkpointer: "memory",
    channels: { intent: {} },
    nodes: [
      {
        id: "resolve", kind: "code", note: "Depends graph",
        fn: (s, ctx) => {
          const chain: string[] = [];
          if (o.skipAuth) {
            ctx.world.chain = ["(no get_current_user)"];
            ctx.world.status = "401";
            ctx.world.note = "Express analogy: middleware never set req.user";
            return { ok: false };
          }
          chain.push("get_current_user → User");
          if (o.skipDb) {
            ctx.world.chain = chain;
            ctx.world.status = "500";
            ctx.world.note = "Handler expected Session — like req.db undefined";
            return { ok: false };
          }
          chain.push("get_db → Session");
          if (String(s.intent) === "write") chain.push("require_role(editor)");
          ctx.world.chain = chain;
          ctx.world.status = String(s.intent) === "write" ? "201" : "200";
          ctx.world.note = "Deps inject like Express middleware, but typed and per-route";
          return { ok: true };
        },
      },
    ],
    edges: [[START, "resolve"], ["resolve", END]],
    layout: {
      [START]: { x: 200, y: 40 },
      resolve: { x: 200, y: 150 },
      [END]: { x: 200, y: 280 },
    },
  }),
};

interface FastapiValidateWorld {
  accepted: boolean;
  errors: string[];
  note: string;
}

export const fastapiValidateGym: SimDef<FastapiValidateWorld> = {
  tryFirst: "Post a valid OrderCreate, then toggle badEmail / missingTotal and read the 422 shape.",
  height: 340,
  presets: [
    { label: "Valid body", input: { body: "ok" } },
    { label: "Partial patch", input: { body: "patch" } },
  ],
  experiments: [
    { id: "badEmail", label: "Invalid email string", effect: "Pydantic rejects like Zod — 422, not a 500 in the handler." },
    { id: "missingTotal", label: "Omit required total", effect: "Required field missing — same idea as Joi.required()." },
  ],
  world: () => ({ accepted: false, errors: [], note: "" }),
  worldTitle: "Pydantic gate",
  renderWorld: (w) => (
    <div>
      <Kv k="body" v={<Pill tone={w.accepted ? "good" : "bad"}>{w.accepted ? "accepted" : "422"}</Pill>} />
      <Rows title="Validation errors" items={w.errors} empty="—" danger={!w.accepted} />
      <Kv k="note" v={w.note || "—"} />
    </div>
  ),
  build: (o: Opts): GraphSpec<FastapiValidateWorld> => ({
    id: "fastapiValidate",
    recursionLimit: 4,
    checkpointer: "memory",
    channels: { body: {} },
    nodes: [
      {
        id: "parse", kind: "code", note: "Pydantic model",
        fn: (s, ctx) => {
          const errors: string[] = [];
          if (o.badEmail) errors.push("email: value is not a valid email address");
          if (o.missingTotal && String(s.body) !== "patch") errors.push("total: field required");
          if (errors.length) {
            ctx.world.accepted = false;
            ctx.world.errors = errors;
            ctx.world.note = "Express+Joi/Zod equivalent — never trust req.body raw";
            return { ok: false };
          }
          ctx.world.accepted = true;
          ctx.world.errors = [];
          ctx.world.note = String(s.body) === "patch"
            ? "Optional fields OK on Patch model (like Zod.partial())"
            : "OrderCreate parsed — handler sees typed object";
          return { ok: true };
        },
      },
    ],
    edges: [[START, "parse"], ["parse", END]],
    layout: {
      [START]: { x: 200, y: 40 },
      parse: { x: 200, y: 150 },
      [END]: { x: 200, y: 280 },
    },
  }),
};

interface FastapiAuthWorld {
  steps: string[];
  status: string;
  note: string;
}

export const fastapiAuthGym: SimDef<FastapiAuthWorld> = {
  tryFirst: "Call a protected route. Toggle noToken / badSig / expired.",
  height: 340,
  presets: [
    { label: "Bearer JWT present", input: { mode: "ok" } },
    { label: "Public health check", input: { mode: "public" } },
  ],
  experiments: [
    { id: "noToken", label: "Omit Authorization header", effect: "401 — same as Express without Passport success." },
    { id: "badSig", label: "Tampered JWT signature", effect: "401 — verify with the server secret, not the model." },
    { id: "expired", label: "Expired token", effect: "401 — refresh flow still lives in your app." },
  ],
  world: () => ({ steps: [], status: "", note: "" }),
  worldTitle: "JWT security dep",
  renderWorld: (w) => (
    <div>
      <Rows title="Auth pipeline" items={w.steps} empty="—" />
      <Kv k="status" v={<Pill tone={w.status === "200" ? "good" : "bad"}>{w.status || "—"}</Pill>} />
      <Kv k="note" v={w.note || "—"} />
    </div>
  ),
  build: (o: Opts): GraphSpec<FastapiAuthWorld> => ({
    id: "fastapiAuth",
    recursionLimit: 4,
    checkpointer: "memory",
    channels: { mode: {} },
    nodes: [
      {
        id: "gate", kind: "code", note: "HTTPBearer + decode",
        fn: (s, ctx) => {
          if (String(s.mode) === "public") {
            ctx.world.steps = ["no Security() on route"];
            ctx.world.status = "200";
            ctx.world.note = "Public routes stay undecorated — like Express without auth middleware";
            return { ok: true };
          }
          const steps = ["HTTPBearer reads Authorization"];
          if (o.noToken) {
            ctx.world.steps = [...steps, "missing bearer → 401"];
            ctx.world.status = "401";
            ctx.world.note = "Depends(security) failed closed";
            return { ok: false };
          }
          steps.push("jwt.decode + verify signature");
          if (o.badSig) {
            ctx.world.steps = [...steps, "signature mismatch"];
            ctx.world.status = "401";
            ctx.world.note = "Never trust payload without verify";
            return { ok: false };
          }
          if (o.expired) {
            ctx.world.steps = [...steps, "exp claim in the past"];
            ctx.world.status = "401";
            ctx.world.note = "Same expiry rules as jsonwebtoken in Node";
            return { ok: false };
          }
          steps.push("get_current_user → principal");
          ctx.world.steps = steps;
          ctx.world.status = "200";
          ctx.world.note = "Passport-JWT ≈ FastAPI Security + Depends";
          return { ok: true };
        },
      },
    ],
    edges: [[START, "gate"], ["gate", END]],
    layout: {
      [START]: { x: 200, y: 40 },
      gate: { x: 200, y: 150 },
      [END]: { x: 200, y: 280 },
    },
  }),
};

// ─── GraphQL (REST/MERN → GraphQL) ───────────────────────────────────────────

interface GraphqlRestWorld {
  roundTrips: number;
  bytes: string;
  note: string;
  prefer: string;
}

export const graphqlRestGym: SimDef<GraphqlRestWorld> = {
  tryFirst: "Compare dashboard load: REST fan-out vs one GraphQL query. Toggle force GraphQL on upload.",
  height: 340,
  presets: [
    { label: "User card (name + avatar)", input: { screen: "card" } },
    { label: "Dashboard (user + 20 orders + items)", input: { screen: "dash" } },
    { label: "File upload + simple CRUD", input: { screen: "upload" } },
  ],
  experiments: [
    { id: "forceGql", label: "Force GraphQL everywhere", effect: "Overkill for upload/CRUD — caching and tooling get harder." },
  ],
  world: () => ({ roundTrips: 0, bytes: "", note: "", prefer: "" }),
  worldTitle: "REST vs GraphQL",
  renderWorld: (w) => (
    <div>
      <Kv k="prefer" v={<Pill tone="good">{w.prefer || "—"}</Pill>} />
      <Kv k="round trips" v={<code>{String(w.roundTrips || "—")}</code>} />
      <Kv k="payload" v={<code>{w.bytes || "—"}</code>} />
      <Kv k="note" v={w.note || "—"} />
    </div>
  ),
  build: (o: Opts): GraphSpec<GraphqlRestWorld> => ({
    id: "graphqlRest",
    recursionLimit: 4,
    checkpointer: "memory",
    channels: { screen: {} },
    nodes: [
      {
        id: "compare", kind: "code", note: "fetch shape",
        fn: (s, ctx) => {
          const screen = String(s.screen);
          if (screen === "upload" && !o.forceGql) {
            ctx.world.prefer = "REST";
            ctx.world.roundTrips = 1;
            ctx.world.bytes = "multipart";
            ctx.world.note = "Uploads + boring CRUD stay simpler on Express/FastAPI REST";
            return { prefer: "REST" };
          }
          if (screen === "card" && !o.forceGql) {
            ctx.world.prefer = "REST";
            ctx.world.roundTrips = 1;
            ctx.world.bytes = "small JSON";
            ctx.world.note = "One resource — GraphQL adds schema tax with little win";
            return { prefer: "REST" };
          }
          if (o.forceGql && screen === "upload") {
            ctx.world.prefer = "GraphQL (forced)";
            ctx.world.roundTrips = 1;
            ctx.world.bytes = "awkward multipart + mutations";
            ctx.world.note = "Forced GQL — possible but usually worse DX than REST";
            return { prefer: "GraphQL" };
          }
          ctx.world.prefer = "GraphQL";
          ctx.world.roundTrips = 1;
          ctx.world.bytes = "exactly the fields the React screen needs";
          ctx.world.note = "REST would be GET /users + /orders + /items (3–N trips, over-fetch)";
          return { prefer: "GraphQL" };
        },
      },
    ],
    edges: [[START, "compare"], ["compare", END]],
    layout: {
      [START]: { x: 200, y: 40 },
      compare: { x: 200, y: 150 },
      [END]: { x: 200, y: 280 },
    },
  }),
};

interface GraphqlResolverWorld {
  path: string[];
  note: string;
}

export const graphqlResolverGym: SimDef<GraphqlResolverWorld> = {
  tryFirst: "Resolve user { orders { total } }. See root vs field resolvers — Express controllers split per field.",
  height: 340,
  presets: [
    { label: "user { name }", input: { query: "flat" } },
    { label: "user { orders { total } }", input: { query: "nested" } },
  ],
  experiments: [
    { id: "rootOnly", label: "Cram everything into root resolver", effect: "Like a fat Express controller — hard to cache and reuse." },
  ],
  world: () => ({ path: [], note: "" }),
  worldTitle: "Resolver walk",
  renderWorld: (w) => (
    <div>
      <Rows title="Resolve order" items={w.path} empty="—" />
      <Kv k="note" v={w.note || "—"} />
    </div>
  ),
  build: (o: Opts): GraphSpec<GraphqlResolverWorld> => ({
    id: "graphqlResolver",
    recursionLimit: 4,
    checkpointer: "memory",
    channels: { query: {} },
    nodes: [
      {
        id: "walk", kind: "code", note: "field resolution",
        fn: (s, ctx) => {
          if (o.rootOnly) {
            ctx.world.path = ["Query.user loads user+orders+items in one blob"];
            ctx.world.note = "Works once; breaks when another field needs orders differently";
            return { ok: true };
          }
          if (String(s.query) === "flat") {
            ctx.world.path = ["Query.user(id)", "User.name (default scalar)"];
            ctx.world.note = "Scalars often need no custom resolver — like returning a DTO field";
          } else {
            ctx.world.path = ["Query.user(id)", "User.orders → list Order", "Order.total (scalar)"];
            ctx.world.note = "Each field ≈ a small Express handler; parent is the previous result";
          }
          return { ok: true };
        },
      },
    ],
    edges: [[START, "walk"], ["walk", END]],
    layout: {
      [START]: { x: 200, y: 40 },
      walk: { x: 200, y: 150 },
      [END]: { x: 200, y: 280 },
    },
  }),
};

interface GraphqlN1World {
  queries: number;
  pattern: string;
  note: string;
}

export const graphqlN1Gym: SimDef<GraphqlN1World> = {
  tryFirst: "Load 20 users’ orders. Toggle dataloader off — count the SQL/Mongo round trips.",
  height: 340,
  presets: [
    { label: "20 users → orders", input: { n: 20 } },
    { label: "3 users → orders", input: { n: 3 } },
  ],
  experiments: [
    { id: "noLoader", label: "No DataLoader (per-field fetch)", effect: "Classic N+1 — same pain as await User.find + Order.find in a loop." },
  ],
  world: () => ({ queries: 0, pattern: "", note: "" }),
  worldTitle: "N+1 vs batch",
  renderWorld: (w) => (
    <div>
      <Kv k="DB round trips" v={<Pill tone={w.queries > 5 ? "bad" : "good"}>{String(w.queries || "—")}</Pill>} />
      <Kv k="pattern" v={<code>{w.pattern || "—"}</code>} />
      <Kv k="note" v={w.note || "—"} />
    </div>
  ),
  build: (o: Opts): GraphSpec<GraphqlN1World> => ({
    id: "graphqlN1",
    recursionLimit: 4,
    checkpointer: "memory",
    channels: { n: {} },
    nodes: [
      {
        id: "load", kind: "code", note: "orders for users",
        fn: (s, ctx) => {
          const n = Number(s.n) || 20;
          if (o.noLoader) {
            ctx.world.queries = 1 + n;
            ctx.world.pattern = "1 users + N order lookups";
            ctx.world.note = "Mongo populate can hide this; GraphQL field resolvers make N+1 obvious";
            return { queries: ctx.world.queries };
          }
          ctx.world.queries = 2;
          ctx.world.pattern = "1 users + 1 batched orders WHERE user_id IN (...)";
          ctx.world.note = "DataLoader batches like a careful $in / JOIN — Express has the same footgun";
          return { queries: 2 };
        },
      },
    ],
    edges: [[START, "load"], ["load", END]],
    layout: {
      [START]: { x: 200, y: 40 },
      load: { x: 200, y: 150 },
      [END]: { x: 200, y: 280 },
    },
  }),
};
