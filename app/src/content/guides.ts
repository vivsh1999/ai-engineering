import type { Track } from "./types";

/**
 * Original in-app subject guides — stand-alone teaching for each track.
 * External library links (including developer blogs) are optional further reading.
 */

export const SUBJECT_GUIDES: Record<Exclude<Track, "review">, string> = {
  models: `## Lesson map

1. \`models-1\` — Models landscape (portfolio routing gym)
2. \`models-2\` — System One: Jev, Clairic, Clef (extract→decide gym)

## Build a model portfolio, not a religion

As of **December 2026**, frontier APIs cluster tightly: Claude Fable 5.2, GPT-6.2 Astra, and Gemini 4 Neon trade leads by benchmark; mid-tiers (Opus/Sonnet 5.5, GPT-6.2 Sol, Gemini Hydrogen) carry most product traffic. Open-weights (Kimi, DeepSeek V4, Qwen3.8/4, Mistral Large 4, Ergo) matter for self-host, residency, and unit cost. Small models own extraction and classification.

### Tiers that matter

| Tier | Use for | Watch for |
| --- | --- | --- |
| Frontier + high reasoning effort | Hard research, long-horizon agents | Cost, TTFT after thinking |
| Mid-tier defaults | Chat, tools, most RAG answers | Still need evals |
| Small / local | Structured extract, classify, route | Weak open-ended reasoning |
| Open-weights (self-host) | PII, coding assistants at scale | License, ops, serving stack |
| **System One** (Jev / Clairic / Clef) | Typed extract & decide — **no free text** | New class (2026); pin versions; HITL on low confidence |

### System One (don’t miss this)

Chat-LLM “return JSON” is still generative. **Clairic** extracts typed fields (\`p_null\`, confidence); **Jev** / **Clef** answer Choice/Score/Noul with probabilities. Cloudflare’s stack: extract → decide → LLM for words. Use them for routing/guardrail steps inside agents — not as a full tool-loop replacement.

### Reasoning models

Adaptive thinking / test-time compute improves hard tasks. Treat **effort** as a product knob: max effort in a support chat is a latency and bill incident waiting to happen. Evaluate reasoning models on trajectory + final answer — they can “think well” and still call the wrong tool.

### Multimodal

Vision, documents, and realtime audio are table stakes. Media is **untrusted content** — apply the same injection assumptions as web pages.

### Frameworks beyond one stack

LangChain/LangGraph are one Build pair. Also know OpenAI Agents, Claude Agent SDK, Pydantic AI, Mastra, CrewAI, LlamaIndex — pick by job (typed Python, TS UI, multi-agent crew, RAG index). Datadog 2026: framework adoption nearly doubled; telemetry must keep up.

### Done when

You can propose a three-model portfolio with routing rules, place System One in an extract→decide step, name when open-weights win, and refuse Arena-only selection.`,

  adaptation: `## Lesson map

1. \`adapt-1\` — Adaptation: LoRA, SFT, distillation (decision-gate gym)

## Decision gate before PEFT

Most production gaps are prompts, tools, retrieval, or evals — not missing weights. Ask: *can structured outputs + better context + tools clear the frozen suite?* Only then adapt.

### When adaptation earns its keep

- **SFT** — format, tone, domain phrasing on clean pairs.
- **LoRA / QLoRA / DoRA** — cheap adapters; merge or hot-swap; Unsloth/Axolotl common.
- **Distillation** — frontier teacher → small student; optimize **quality + $/token**, not loss alone.

### Contamination trap

Fine-tuning on production traces that include injections or wrong tool calls teaches the bug. Prefer curated/synthetic data with a holdout eval after every run.

### Done when

You can walk a stakeholder through the gate, sketch a LoRA vs distill choice, and refuse fine-tuning as a substitute for allowlists or RAG.`,

  inference: `## Lesson map

1. \`inf-1\` — Inference, caching & cost (cache/routing gym)
2. \`inf-2\` — Prefill/decode disaggregation & request-class routing

## 2026 is an inference year

Reasoning models, long context, and agents turned serving into a systems problem: KV-cache, batching, routing, and economics. Track **cost per successful task**.

### Levers that move the bill

1. **Prompt / prefix caching** — stable system+tools prefix; append-only history; no per-second timestamps up front.
2. **Routing** — small/mid first; escalate on confidence or taxonomy bucket; **request-class** routes for main vs subagent vs compaction.
3. **Effort & step caps** — bound reasoning and tool loops.
4. **Payload hygiene** — truncate tool results; don't dump junk into the window.
5. **Structured outputs** — constrained decoding cuts parse retries.
6. **Self-host** — vLLM / SGLang when open-weights + volume justify ops.
7. **P/D disaggregation (llm-d)** — separate prefill vs decode pools when long prompts stall interactive traffic.

### Gateways

Multi-provider is normal (>70% of orgs use 3+ models). A gateway centralizes auth, failover, and policy — don't scatter raw SDKs. Semantic routers can keep one virtual model name while logging which backend answered.

### Done when

You can name five cost levers, design a cheap→expensive cascade, explain when vLLM/llm-d enter, and split agent request classes.`,

  foundations: `## Lesson map

1. \`fd-1\` — Least agency: when NOT to use an agent
2. \`fd-workflows\` — Anthropic workflow patterns (before agents)
3. \`fd-2\` — Bare agent loop, then frameworks
4. \`fd-a2a\` — A2A: peer agents across stacks (after you know MCP vs tools)

## Prerequisites (beginner)

Before agents, get comfortable with:

- **Tokens** — models bill and limit by tokens (roughly ~¾ of an English word). The context window is system + history + docs + reply, all together.
- **Messages** — \`system\` / \`user\` / \`assistant\` (and later \`tool\`) turns. The API is usually stateless: you resend history each call.
- **Structured output** — prefer schema-constrained JSON over “please reply as JSON.” Validate in code; schemas do not encode business rules.
- **Tool calling** — the model *requests* a tool; **your code** executes it and returns a result. That loop *is* an agent.

Cost and latency scale with tokens and tool rounds. Measure both early.

## How to think about agency

Start with the smallest system that can do the job well under real constraints: quality, cost, latency, and auditability. Extra autonomy is a tax — pay it only when the product needs branching decisions, multi-step side effects, or human gates that a fixed pipeline cannot express.

### Three product shapes

1. **Retrieve and answer** — the facts live in documents; return an answer with citations.
2. **Fixed workflow** — your code owns the steps (chain, route, fan-out, critique loop).
3. **Tool-calling agent** — the model chooses tools turn by turn until a stop condition.

Prefer (1) or (2) until you can name the decision that *requires* a loop.

### Workflow patterns worth naming

| Pattern | Use when | Watch for |
| --- | --- | --- |
| Chaining | Fixed subtasks in order | Missing quality gates between steps |
| Routing | Different prompts or tools per class | One bloated prompt that half-works |
| Parallel work | Independent sections or votes | Paying serial latency for no reason |
| Plan then workers | Dynamic fan-out of subtasks | Unbounded spawn without budgets |
| Generate then critique | Draft needs a checker | Endless polish loops |

An **agent** means the model directs tools in a loop — not “any multi-step LLM call.”

### Plan before you burn tokens

For longer tasks, separate **planning** from **execution**. Ask for a plan first; reject invalid tools, impossible step counts, or missed constraints; only then run. Without that gate, an agent can spend hours (and money) looping before anyone notices.

Common planning failures to measure later: invalid tool name, wrong arity, wrong parameter values, “done” when the goal or budget was missed.

### The bare loop

Whiteboard this without a framework:

\`\`\`
messages = [user]
while True:
  ai = model.invoke(messages, tools=schemas)
  messages.append(ai)
  if not ai.tool_calls: break
  for call in ai.tool_calls:
    messages.append(tool.execute(call))
\`\`\`

Then place features on a simple stack: **API / graph layer** → **durable runtime (threads)** → **harness (tools, middleware, HITL, evals)** → **observability (traces → datasets → gates)**. Shipping is not the end — observe production, refine, repeat.

### Done when

You can refuse an unnecessary agent with numbers, name the workflow patterns above, sketch the bare loop, and place a feature on the stack without leaving the hub.`,

  langchain: `## Lesson map

1. \`lc-1\` — The agent loop: models, messages, tools
2. \`lc-2\` — Structured output and runtime context
3. \`lc-3\` — Middleware and tests with a fake model

## Shipping a small production agent

\`createAgent\` (or the equivalent one-model tool loop) is the shortest path to something runnable. Under the hood it is still a graph: a **model** node, a **tools** node, and a conditional edge that loops while tool calls remain.

### What you still own

- **Tool schemas** — clear names, descriptions, and argument types. Models treat descriptions like API docs.
- **Runtime context** — tenant and user ids come from *your* auth layer, never from free-form model text.
- **Structured output** — end the run with a schema your app can route on.
- **Middleware** — PII scrub, model-call limits, human approval on irreversible tools, fallbacks when a provider fails.

### Design rules that hold up

1. Authorization lives outside the model — **bind** tenant/user into the tool at construction time; do not let the model pass \`tenantId\`.
2. Irreversible tools pause for a human (refunds, deletes, sends).
3. Tests use a fake model: assert tool choice and structured fields without paying for tokens.
4. Budgets beat hope — recursion and call limits stop runaway loops.
5. Prefer fewer, non-overlapping tools. If removing a tool does not hurt task success, remove it.

### Done when

You can add a tool, add a structured field, wrap middleware, and write a fake-model test that catches a bad refund — then explain each choice in under two minutes.`,

  langgraph: `## Lesson map

1. \`lg-1\`–\`lg-3\` — State, reducers, conditional routing
2. \`lg-4\`–\`lg-5\` — Tools + checkpointers
3. \`lg-6\` — Human-in-the-loop
4. \`lg-7\` + \`lg-10\` — Streaming + evaluation
5. Day 10 order: \`lg-8\` subgraphs → \`lg-9\` multi-agent → \`lg-11\` capstone → \`lg-invoice\` project

## Stateful graphs you can resume

A workflow here is **shared state** + **nodes** that return partial updates + **edges** (including conditional ones) + **compile**. Reducers merge updates (append for lists; overwrite by default). Conditional edges return labels mapped to the next node or stop.

### Why production graphs look different from demos

Agent runs are slow (seconds to hours), non-deterministic, and expensive to restart from scratch. That pushes you toward:

- **Checkpointing** after steps so crashes and human pauses resume the same thread.
- **Streaming** so users see progress while work continues (perceived latency matters when wall-clock latency cannot shrink).
- **Safe parallel branches** when steps do not depend on each other — without racing shared state.

### Durability and humans

- **Checkpointer + thread id** — resume after a crash; a new thread starts empty.
- **Interrupt + resume command** — pause for a human without reinventing persistence.
- **Stream modes** — show progress in the UI and assert *which path* ran in tests.

### Multi-agent without chaos

Compose expertise with subgraphs. A supervisor can route with an explicit goto. Cap rounds. Prefer **path assertions** (nodes visited, tools called) over judging the prose — a broken router can still sound polite.

### Done when

You can draw state, nodes, and edges; pause for a human; resume a thread; stream path events; and defend multi-agent vs a single graph with eval hooks.`,

  rag: `## Lesson map

1. \`rag-1\` — Retrieve, generate, cite
2. \`rag-2\` — Hybrid retrieval and failure diagnosis
3. \`rag-3\` — Agentic RAG with caps

## Grounded answers you can diagnose

Retrieval-augmented generation is a pipeline you own end to end: **chunk → index → retrieve → (optional rerank) → generate with citations → evaluate.** Fluent wrong answers are usually a layer failure, not “the model is dumb.”

### Failure map

| Symptom | Look here first |
| --- | --- |
| Wrong document, confident answer | Retrieval, chunking, hybrid search |
| Right document, wrong claim | Generation prompt / grounding rules |
| Missing or invented citations | Citation contract in the output |
| Outdated policy | Index freshness |
| Empty or thin hits under a tenant filter | Approximate index + filter interaction |

### Practical defaults

- Mix keyword and dense retrieval when the corpus needs both; rerank when top-k is noisy.
- Treat citations as required output, not decoration.
- Build a small eval set with **expected chunk ids** before endless prompt tweaks.
- Agentic RAG means bounded tools (\`rewrite\`, \`retrieve\`, \`grade\`) with caps and a clear refuse path — not open browsing forever.
- On Postgres + vectors: measure **recall@k against exact search** before chasing latency; confirm \`EXPLAIN\` shows an index-friendly \`ORDER BY embedding <=> $1 LIMIT k\`.

### Done when

You can break groundedness on purpose in the gym, write five eval queries with expected chunks, and sketch rewrite → retrieve → grade → answer or refuse with a hard tool budget.`,

  evals: `## Lesson map

1. \`ops-ea\` — Error analysis first
2. \`ops-1\` — Evals & CI: trajectory gates

## Make failures cheap to find

Start with **error analysis**, not dashboards. Sample realistic traces, open-code what went wrong into a short **taxonomy**, then automate checks only for frequent or costly buckets. Freeze a suite and merge on green.

### Build the harness like a product feature

1. Label in a spreadsheet: input, output, notes, **pass/fail** (or win/lose/tie for comparisons).
2. Aim for enough **failures** (dozens, not five) — those are the trust-busting cases.
3. One automated judge (or code check) **per criterion** — not a single “god evaluator” for tone + faithfulness + tool choice.
4. Hold out a test slice so you are not overfitting the judge prompt.
5. Run the harness on every meaningful change; CI catches regressions, production sampling feeds the next taxonomy pass.

### Trajectory checks beat vibe checks

For agents, assert routes taken, tools called (valid name + params), human gates hit, and schema validity. Model-as-judge is optional and noisy — pin versions and prefer deterministic path checks when you can. Planning failures (invalid tool, bad args, false “complete”) deserve their own counters.

### Done when

You can build a failure taxonomy from traces, turn two buckets into CI assertions, and explain why a polite text-only “pass” is not enough for agents.`,

  security: `## Lesson map

1. \`ops-2\` — Agentic security: OWASP-style attack gym

## Agents widen the blast radius

Tools, memory, retrieved documents, and other agents create attack surface beyond a plain chatbot. Design as if untrusted text will try to change goals, steal data, or trigger dangerous tools.

### Assume the attacker already owns the prompt contents

Anything the model sees — user text, search hits, tickets, tool results — can carry instructions. There is no reliable “escape hatch” the way parameterized SQL has. Ask: if the model obeyed the attacker, what can it still do? If that answer is unacceptable, the capability should not exist for that session.

### The lethal combination

Danger stacks when a system can **see private data**, **read untrusted content**, and **send data out**. Remove at least one leg wherever you can. A single over-powered connector can combine all three.

### Defenses that belong in code

- **Bind** tenant and user into tools at creation — the model never chooses \`tenantId\`.
- Allowlists for tools and destinations — not “please don’t.”
- Clear instruction priority: system and developer policy beat tool results and retrieved docs.
- Gate what gets written into durable memory.
- Treat tool descriptions and RAG chunks as untrusted input; sanitize model output before rendering or forwarding.
- Scrub or refuse high-risk patterns; require a human on irreversible actions.

### Done when

You can name the main agentic risks, stop an injection in the gym with allowlist and hierarchy, and refuse shipping a tool that trusts the model for tenant identity.`,

  context: `## Lesson map

1. \`ops-3\` — Context engineering, memory & cost

Best after LangGraph + Evals (guided day 15).

## Context is a budget

More tokens are not automatically better. As windows fill with low-signal junk, models lose the important bits — that degradation is what you are designing against. Think of the window as scarce working memory you curate every step.

### Four moves

| Move | Idea | Example |
| --- | --- | --- |
| **Write** | Park info outside the window | Scratchpad / state fields / long-term store |
| **Select** | Pull only what this step needs | Relevant memories, tools, or chunks |
| **Compress** | Keep signal, drop bulk | Summarize old turns; trim tool payloads |
| **Isolate** | Split across agents or sandboxes | Sub-agent with its own window; heavy objects in env state |

Also watch for poisoning (bad “facts” that stick), distraction (noise drowning the task), confusion (irrelevant tools/docs), and clash (contradictory instructions in the same window).

### Production memory (beyond “just RAG”)

2026 agent memory designs (e.g. Databricks **MemCurrent**, Letta/MemGPT-style OS paging) separate **pinned memory blocks**, **episodic** traces, and **derived** summaries with versioned writes — not one vector index for everything. Tool-mediated recall + offline consolidation beats stuffing the whole history into the window.

### Levers that work in practice

- Compact older turns on purpose, knowing you drop detail.
- Store durable facts outside the prompt when they must survive.
- Set token budgets per turn and per task; measure before raising limits.
- Too many overlapping tool descriptions confuse selection — fewer, sharper tools win.
- Durable memory is also an attack surface (tie back to security).

### Done when

You can feel rot in the gym, choose write/select/compress/isolate for a scenario, sketch block vs episodic memory, and name a token SLO you would defend in a design review.`,

  postgres: `## Lesson map

1. \`pg-9\` — Reading EXPLAIN
2. \`pg-10\` — Indexes (incl. GIN)
3. \`pg-11\` — Pagination, joins, work_mem
4. \`pg-12\` — MVCC, vacuum, locks
5. \`pg-13\` — pg_stat_statements, pooling, partitioning
6. \`pg-14\` — pgvector: HNSW, filters, iterative scans (read vector case studies after this)

## The database is part of the agent runtime

Slow SQL shows up as a “flaky agent.” Treat Postgres as a first-class piece of the system: checkpoints, thread state, and embeddings often live here.

### Tuning loop

**Find** the expensive query → **read** the plan (\`EXPLAIN (ANALYZE, BUFFERS)\`) → **change one thing** → **measure**. Never stack three index changes and guess.

### Shapes to recognize

- Sequential scan vs index vs bitmap — and when random I/O hurts.
- Composite, partial, expression, and GIN indexes — pick from the **query shape**.
- \`OFFSET\` vs **keyset** pagination for deep pages.
- MVCC dead tuples and long transactions → bloat; lock queues during migrations.
- Partition pruning for time-series facts agents query often.

### Vectors without magical thinking

For \`pgvector\` / HNSW-style indexes:

- Tune **recall@k** against an exact-search truth set before optimizing latency.
- Prefer adjusting query-time exploration (\`ef_search\`) before rebuild-heavy knobs.
- Keep \`ORDER BY embedding <=> $query LIMIT k\` index-friendly — wrapping distance in expressions often forces a seq scan + sort.
- Tenant/ACL filters can discard ANN candidates and **under-return**; iterative scans or structural fixes (partial indexes, partitions) matter in production RAG.

### Done when

You can explain a plan aloud, justify one index, convert OFFSET to keyset, and say how you’d prove vector recall before shipping.`,

  mcp: `## Lesson map

1. \`mcp-1\` — MCP: host, client, server
2. \`mcp-2\` — Agent Skills & MCP Skills (progressive loading gym)

Prereq hint: Agentic security helps before production MCP.

## One protocol, many tools

Think in three roles:

| Piece | Job |
| --- | --- |
| **Host** | The agent runtime that opens connections |
| **Client** | One connection from host to a server |
| **Server** | Exposes tools, resources, or prompts |

A shared protocol reduces one-off integrations. It does **not** replace authorization, allowlists, or supply-chain judgment.

### Skills (procedures) vs tools (capabilities)

**Agent Skills** (\`SKILL.md\` + assets) teach *how to work*. Load metadata first; fetch full bodies only when needed. MCP’s Skills extension can serve them as versioned resources (\`skill://\`, digests). Still treat skill text as untrusted; block unsafe shell-in-skill patterns.

### Rules that keep you safe

- Allowlist servers; default-deny dangerous tools (shell, arbitrary HTTP).
- Namespace tools — the same name on two servers is a footgun.
- Treat server-provided text, including tool descriptions, as untrusted — descriptions can change upstream without a release on your side.
- Prefer **vendoring** tool definitions into your repo when you need reviewable schemas; still treat runtime responses as untrusted.
- Watch for one server that combines private data access, untrusted inputs (issues, tickets), and an exfil path (PRs, writes, HTTP) — that is the lethal combination in one box.
- Give each server the least privilege it needs (read-only when possible).

### Done when

You can explain host, client, and server in one minute, load skills progressively, show Blocked vs Called in the gym, and sketch which servers an invoice-style agent would need — with one leg of the trifecta removed.`,

  voice: `## Lesson map

1. \`voice-1\` — Voice agents: realtime vs chained

## Voice is latency and interruption

Two common shapes:

1. **Cascaded / chained** — speech-to-text → language model (plus tools) → text-to-speech. Full text trail; swap components; mature tool calling; higher engineering to keep latency acceptable (stream between stages).
2. **Realtime** — speech-to-speech (turn-based or full-duplex). Lower structural latency and richer prosody; harder to audit; tool/HITL patterns are less mature; scripted exact wording is harder.

For many production agents, a well-streamed cascade remains the default when you need transcripts, compliance review, or independent model swaps. Reach for realtime when interruption and end-to-end latency dominate.

### Let the product pick

| Need | Lean toward |
| --- | --- |
| Natural interruption / expressive speech | Realtime |
| Auditable text + heavy tools | Cascaded |
| Irreversible actions | Explicit confirmation on either path |
| Recording or compliance | Design capture before picking a vendor |

Voice evals care about turn-taking, barge-in, and latency — not only answer text.

### Done when

You can pick realtime vs cascaded for a concrete constraint and name one voice-specific eval.`,

  deploy: `## Lesson map

1. \`deploy-1\` — Deploy readiness: runtimes & gates
2. \`deploy-2\` — OTel GenAI conventions & portable traces
3. \`cu-1\` — Computer use: drivers, sandbox, approvals

Prereq hint: Evals & CI (\`ops-1\`) before relying on eval-gate ship checks.

## Ship is a checklist

Pushing a container is not the same as being production-ready. Before you call it live:

- Durable checkpoints and thread ids (crash recovery and human pause).
- A frozen eval gate in CI.
- Authorization from app context — never tenant id from the model.
- Human gates on irreversible tools; secrets kept out of prompts and logs.
- A deliberate runtime choice (managed agent host, edge workers, serverless route, cloud agent service) that still honors the same safety invariants.
- **Portable telemetry** — OpenTelemetry GenAI semantic conventions so multi-provider \`$\`/latency/tool spans share one schema (pin versions).
- **Computer-use harness** — sandboxed driver + approvals; never raw host Playwright for the model.

### After ship

The real loop is **ship → observe → refine**. Traces feed light online checks and alerts on the failure buckets you already named. Deploy without observe is hope.

### Done when

You can fail a ship in the gym by removing the checkpointer or eval gate, list GenAI span fields you’d require, and describe a safe computer-use policy.`,

  typescript: `## Lesson map

1. \`ts-1\` — TypeScript surfaces: AI SDK, LangGraph.js, Agents JS

Prereq hint: finish LangChain/LangGraph Python path first so TS is transfer.

## Pick the TypeScript surface by job

| Need | Sensible default |
| --- | --- |
| React or Next streaming UI | AI SDK-style chat and tool loop helpers |
| Durable human-in-the-loop graphs | LangGraph on JS/TS |
| Lightweight official tool loop | Agents JS with handoffs and guardrails |

The SDK does not erase production rules: you still own authorization, budgets, evals, and human gates. Prefer **binding** tenant scope into tools when you construct them. If you pull tools from MCP, consider locking schemas and descriptions in source control so upstream description drift cannot rewrite your prompt without a PR.

### Done when

You can recommend a TypeScript surface for UI vs durable HITL vs a simple tool loop, and name what you would still build yourself.`,
};

export function guideFor(track: Track): string | undefined {
  if (track === "review") return undefined;
  return SUBJECT_GUIDES[track];
}
