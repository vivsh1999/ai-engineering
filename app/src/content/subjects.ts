import type { Lesson } from "./types";
import {
  a2aGym,
  browserAgentsGym,
  computerUseGym,
  deployGym,
  otelGym,
  mcpGym,
  memoryArchGym,
  openaiRuntimeGym,
  skillsGym,
  typescriptGym,
  voiceGym,
} from "../sims/subjects";

/** Elective subjects — choosable on Home, not forced onto the 16-day guided path.
 *  Also holds Dec 2026 gap lessons that attach to existing tracks (Skills, A2A, computer use, OTel, memory, browser). */

export const ELECTIVE_LESSONS: Lesson[] = [
  {
    id: "fd-a2a", track: "foundations", day: 0, minutes: 55,
    title: "A2A: peer agents across stacks",
    scenario: "Vendor B’s research agent must hand a cited brief to your writer agent — different clouds, different frameworks.",
    intro: `**MCP** is vertical: agents ↔ tools/data. **A2A (Agent2Agent)** is horizontal: peer agents discover each other with **Agent Cards**, delegate **tasks**, and exchange artifacts — now under the **Agentic AI Foundation (AAIF)** with a stable v1.0 line.

Use A2A when the other party is an *agent* with its own loop, not a tool. Don’t fake peer protocol by stuffing another agent’s HTTP API into MCP tool schemas — you lose task lifecycle, authz on cards, and portable discovery.

This gym is a no-key sketch of card → task → status.`,
    goals: [
      "Contrast MCP (tools) vs A2A (peer agents)",
      "Name Agent Card + task as the core objects",
      "Refuse unsigned / unauthenticated peer cards",
    ],
    pitfalls: [
      "Calling every remote HTTP API “A2A”",
      "Accepting arbitrary Agent Cards",
      "Using A2A for a simple CRUD tool",
    ],
    sim: a2aGym,
    quiz: [
      { q: "A2A primarily standardises…", options: ["GPU kernels", "Peer agent discovery and task delegation", "Postgres vacuum", "CSS"], answer: 1, why: "Horizontal agent-to-agent protocol." },
      { q: "MCP vs A2A?", options: ["Same thing", "MCP = tools/data; A2A = peer agents", "A2A replaces TLS", "MCP is only for voice"], answer: 1, why: "Vertical vs horizontal." },
      { q: "Unsigned Agent Card from the internet?", options: ["Always trust", "Authenticate / allowlist peers", "Paste into system prompt", "Disable MCP"], answer: 1, why: "Spoofed peers are a confused-deputy risk." },
    ],
    practice: [
      "Run research vs toolish presets; write one sentence on which protocol fits each.",
      "Turn on “Fake A2A with MCP tool dumps” and note what breaks.",
      "Sketch an Agent Card for an “invoice specialist” agent that other agents can ask to check a supplier invoice: list its skills and how callers authenticate.",
    ],
    interview: [
      { q: "When do you use A2A instead of MCP?", a: "MCP when I need tools and resources. A2A when another agent must run its own loop and return a task/artifact — with Agent Cards and auth. I don’t fake peers as MCP tools." },
    ],
    resources: [
      { label: "A2A joins AAIF", href: "https://a2a-protocol.org/latest/blog/2026/08/27/a-new-chapter-for-a2a-joining-the-agentic-ai-foundation/" },
      { label: "AAIF — A2A announcement", href: "https://aaif.io/blog/a2a-joins-aaif" },
      { label: "Linux Foundation — AAIF", href: "https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation" },
    ],
  },
  {
    id: "mcp-1", track: "mcp", day: 0, minutes: 70,
    title: "MCP: host, client, server",
    scenario: "Your agent needs CRM slots and local notes without bespoke integrations for every app.",
    intro: `**Model Context Protocol (MCP)** gives agents a shared way to reach tools and data: a host app connects to servers that expose tools and resources under one contract.

Mental model:

- **Host** — your agent runtime (IDE, CLI, or Node service)
- **Client** — connection inside the host to one server
- **Server** — exposes tools (and optionally resources/prompts)

Security still matters: allowlist servers, namespace tools, never treat server text as system instructions. This gym is a no-key sketch of connect → call → block.`,
    goals: [
      "Explain host / client / server in one minute",
      "Name why overlapping tool names and untrusted servers are dangerous",
      "Place MCP next to LangChain tools — protocol vs framework",
    ],
    pitfalls: [
      "Connecting every MCP server with full trust",
      "Duplicate tool names across servers",
      "Assuming MCP replaces authz",
    ],
    sim: mcpGym,
    quiz: [
      { q: "MCP primarily standardises…", options: ["Model weights", "How apps expose tools/data to agents", "Postgres indexes", "CSS themes"], answer: 1, why: "Protocol for tools/resources — USB-C for agents." },
      { q: "Two servers both expose read_file. Risk?", options: ["None", "Ambiguous tool choice / wrong server", "Faster answers", "Free GPU"], answer: 1, why: "Toggle overlapping names in the gym." },
      { q: "Untrusted server offers run_shell. Host should…", options: ["Always allow", "Allowlist / block by default", "Put it in the system prompt", "Disable MCP forever"], answer: 1, why: "Supply-chain risk — ASI04-shaped." },
    ],
    practice: [
      "Run all three presets; note Blocked vs Called.",
      "Enable untrusted server + rogue preset; then disable and re-run.",
      "An agent reads supplier invoices, looks up purchase orders and records payments. Sketch which MCP servers it would need.",
    ],
    interview: [
      { q: "What is MCP and when would you use it?", a: "MCP is an open protocol so agents can call tools and read resources from many apps through one contract. I use it to avoid one-off integrations, but I still allowlist servers, namespace tools, and keep authz in my app — the protocol doesn't make a rogue server safe." },
    ],
    resources: [
      { label: "Model Context Protocol", href: "https://modelcontextprotocol.io/" },
      { label: "HF MCP Course", href: "https://huggingface.co/learn/mcp-course/en/unit0/introduction" },
      { label: "Claude Agent SDK — MCP", href: "https://code.claude.com/docs/en/agent-sdk/mcp" },
    ],
  },
  {
    id: "mcp-2", track: "mcp", day: 0, minutes: 65,
    title: "Agent Skills & MCP Skills",
    scenario: "Every agent prompt embeds a 40kb deploy runbook. You want progressive expertise packages instead.",
    intro: `**Agent Skills** package *how to work* (\`SKILL.md\` + assets) separate from **MCP tools** (*what to call*). Load metadata first, fetch full instructions only when the task matches — progressive disclosure.

**MCP Skills extension (SEP-2640)** can serve those packages over Resources (\`skills/list\`, \`skills/get\`, \`skill://…\`) with digests so clients detect rug pulls. Local skills that embed \`!shell\`-style commands need fail-closed hooks (\`PreSkillShellCommand\`); don’t treat skill text as trusted system policy.

Skills complement MCP — they don’t replace allowlists or authz.`,
    goals: [
      "Separate Skills (procedures) from MCP tools (capabilities)",
      "Use list→get progressive loading instead of dumping every skill",
      "Check digests / block unsafe shell-in-skill patterns",
    ],
    pitfalls: [
      "Eager-loading every skill into context",
      "Skipping sha256 checks on MCP-served skills",
      "Letting SKILL.md run shell without a dedicated hook",
    ],
    sim: skillsGym,
    quiz: [
      { q: "Skills primarily package…", options: ["GPU drivers", "Procedural expertise (SKILL.md + assets)", "Only API keys", "Arena scores"], answer: 1, why: "How to work, not raw weights." },
      { q: "Progressive disclosure means…", options: ["Load every file always", "Fetch full skill bodies only when needed", "Disable MCP", "Skip evals"], answer: 1, why: "list/metadata then get." },
      { q: "Skill bytes change after list with a new digest…", options: ["Ignore", "Treat as rug-pull risk / refuse", "Raise temperature", "Fine-tune"], answer: 1, why: "Supply chain on instructions." },
    ],
    practice: [
      "Compare dump vs progressive presets in the gym.",
      "Enable rug-pull and shell-skill toggles; write the control you’d require.",
      "Draft a 10-line SKILL.md outline for a runbook on approving supplier invoices.",
    ],
    interview: [
      { q: "How do Agent Skills relate to MCP?", a: "Skills package procedures with progressive loading; MCP exposes tools/resources. MCP can also serve skills as versioned resources. I still allowlist servers and verify digests — skills are untrusted content." },
    ],
    resources: [
      { label: "Claude — Agent Skills overview", href: "https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview" },
      { label: "MCP Skills extension", href: "https://modelcontextprotocol.io/extensions/skills/overview" },
      { label: "Skills vs MCP (Anthropic)", href: "https://claude.com/resources/articles/extending-claude-capabilities-with-skills-mcp-servers" },
    ],
  },
  {
    id: "voice-1", track: "voice", day: 0, minutes: 60,
    title: "Voice agents: realtime vs chained",
    scenario: "Product wants a phone support agent that can interrupt and look up billing mid-call.",
    intro: `Two common voice architectures:

1. **Chained** — speech-to-text → language model (+ tools) → text-to-speech. Simple; tools between turns; higher latency.
2. **Realtime** — speech-to-speech duplex. Low latency and barge-in; tool calls share the live session; harder HITL.

Pick from product constraints: interruption, tool timing, cost, compliance recording. This gym compares latency and mid-speech tools with no API key.`,
    goals: [
      "Choose realtime vs chained for a concrete product constraint",
      "Explain why HITL is harder on a live audio session",
      "Name one eval difference for voice (turn-taking / interruption)",
    ],
    pitfalls: [
      "Defaulting to realtime for batch FAQ",
      "Irreversible tools with no pause on a live call",
      "Ignoring recording/compliance needs",
    ],
    sim: voiceGym,
    quiz: [
      { q: "User barges in mid-sentence. Which architecture fits better?", options: ["Chained only", "Realtime duplex", "RAG only", "Batch cron"], answer: 1, why: "Realtime supports interruption." },
      { q: "Chained STT→LLM→TTS typically runs tools…", options: ["During TTS audio", "Between turns after STT", "Inside the microphone driver", "Never"], answer: 1, why: "Tools sit on the LLM step between modalities." },
      { q: "Refund on a live call needs…", options: ["No guardrails", "Explicit HITL / confirmation UX", "Higher temperature", "More MCP servers"], answer: 1, why: "Irreversible + realtime is risky without a pause." },
    ],
    practice: [
      "Run Live interruption on both architectures (use force toggles).",
      "Write one sentence: when you'd still pick chained.",
      "List an eval you'd add for barge-in behaviour.",
    ],
    interview: [
      { q: "Realtime or chained voice agent?", a: "Chained when latency is OK and I want simple tool/HITL turns. Realtime when barge-in and low latency matter. Irreversible actions still need a confirmation path — especially on a live call." },
    ],
    resources: [
      { label: "OpenAI Voice agents guide", href: "https://developers.openai.com/api/docs/guides/voice-agents" },
      { label: "OpenAI Realtime API", href: "https://developers.openai.com/api/docs/guides/realtime" },
      { label: "LiveKit Agents", href: "https://docs.livekit.io/agents/" },
    ],
  },
  {
    id: "deploy-1", track: "deploy", day: 0, minutes: 65,
    title: "Deploy readiness: runtimes & gates",
    scenario: "Friday ship of an invoice approval agent (reads invoices, waits for a manager, records payment) — three runtimes on the table, checklist incomplete.",
    intro: `Deploy is not “docker push and pray.” Before production:

- Durable **checkpointer** / thread ids for HITL and crash recovery
- **CI eval gate** (the course repo: \`ci/eval-gate.mjs\`)
- **Authz** from the app, not the model
- HITL on irreversible tools; secrets out of prompts/logs

Runtimes differ (managed agent hosts, edge workers, serverless AI routes) — the checklist doesn't. This gym fails ready-to-ship when you skip a control.`,
    goals: [
      "List the non-negotiable deploy checklist items",
      "Map the same agent to at least two runtimes",
      "Explain why no-checkpointer kills HITL",
    ],
    pitfalls: [
      "Shipping without an eval gate",
      "MemorySaver in multi-instance prod",
      "Tenant id accepted from tool args",
    ],
    sim: deployGym,
    quiz: [
      { q: "HITL across process restarts needs…", options: ["Bigger prompts", "Durable checkpointer + thread_id", "More agents", "CSS"], answer: 1, why: "Toggle no checkpointer." },
      { q: "Prompt PR with no CI evals…", options: ["Fine if LGTM", "Can merge polite-but-wrong routers", "Speeds Postgres", "Fixes MCP"], answer: 1, why: "Toggle no eval gate." },
      { q: "Which is runtime-specific vs universal?", options: ["Authz from app context", "Workers vs LangSmith wiring", "HITL on refunds", "Secrets out of logs"], answer: 1, why: "Checklist is universal; wiring differs." },
    ],
    practice: [
      "Fail the checklist with each experiment once.",
      "Pick a runtime for that invoice approval agent and justify it in two sentences.",
      "Confirm \`node ci/eval-gate.mjs\` is green locally.",
    ],
    interview: [
      { q: "How do you know an agent is ready to deploy?", a: "Durable state for threads/HITL, frozen eval gate in CI, app-level authz, HITL on irreversible tools, secrets hygiene, and a chosen runtime with monitoring. I can fail a readiness checklist on purpose and say which control broke." },
    ],
    resources: [
      { label: "LangSmith Deployment", href: "https://docs.langchain.com/langsmith/deployments" },
      { label: "Cloudflare Agents", href: "https://developers.cloudflare.com/agents/" },
      { label: "LangSmith CI/CD", href: "https://docs.langchain.com/langsmith/cicd-pipeline-example" },
    ],
  },
  {
    id: "deploy-2", track: "deploy", day: 0, minutes: 55,
    title: "OTel GenAI conventions & portable traces",
    scenario: "Each vendor SDK emits different span names — finance can’t compare $/task across OpenAI, Anthropic, and self-host.",
    intro: `**OpenTelemetry GenAI semantic conventions** (standalone repo; v0.1.x through late 2026) give portable attributes for inference, tools, agents, tokens, cache hits, and reasoning — plus emerging MCP/A2A convention work.

Pin a schema version in your collectors. Export the same \`gen_ai.*\` fields from gateways and frameworks so CI evals and online monitors share one taxonomy. OTel doesn’t replace your frozen suite — it makes cost/latency/tool loops comparable.

Pair with the deploy checklist: traces without authz or eval gates still ship polite failures.`,
    goals: [
      "Name why vendor-native traces aren’t enough for multi-model portfolios",
      "List must-have GenAI span/metric fields (model, tokens, tool, cache)",
      "Pin convention versions in the collector pipeline",
    ],
    pitfalls: [
      "Treating Development-status conventions as forever-stable without pins",
      "Logging raw prompts with secrets",
      "Metrics without tying to task success",
    ],
    sim: otelGym,
    quiz: [
      { q: "OTel GenAI conventions mainly solve…", options: ["Model training", "Portable gen_ai spans/metrics across vendors", "CSS theming", "Vacuum tuning"], answer: 1, why: "Common schema for LLM/agent telemetry." },
      { q: "Before relying on new convention fields in prod…", options: ["Pin/version the schema you emit", "Delete evals", "Disable sampling", "Store API keys in spans"], answer: 0, why: "Conventions still evolve." },
      { q: "Best companion signal to token metrics?", options: ["Font size", "Task success / taxonomy bucket", "Arena Elo only", "Disk color"], answer: 1, why: "$/successful task." },
    ],
    practice: [
      "Run multi-provider vs vendor-only presets; note when portable flips false.",
      "List five attributes you’d require on every LLM span.",
      "Sketch collector → backend with a pinned GenAI schema version.",
      "Note one secret redaction rule for prompt/tool payloads.",
    ],
    interview: [
      { q: "How do you observe multi-provider agents?", a: "I emit OpenTelemetry GenAI semantic conventions from the gateway—model, tokens, cache, tools, agent spans—pin the schema version, redact secrets, and join metrics to task success so cost and quality share one taxonomy." },
    ],
    resources: [
      { label: "OTel — GenAI observability", href: "https://opentelemetry.io/blog/2026/genai-observability/" },
      { label: "semantic-conventions-genai", href: "https://github.com/open-telemetry/semantic-conventions-genai" },
      { label: "Datadog — State of AI Engineering", href: "https://www.datadoghq.com/state-of-ai-engineering/" },
    ],
  },
  {
    id: "cu-1", track: "deploy", day: 0, minutes: 60,
    title: "Computer use: drivers, sandbox, approvals",
    scenario: "Product wants an agent to click through a vendor portal. Someone proposes “give the model Playwright on the laptop.”",
    intro: `**Computer use** (OpenAI GA-style \`computer\` tool and peers) has the model emit batched mouse/keyboard actions. Your app owns a **ComputerDriver**, screenshots, step budgets, and **approvals** — especially for destructive UI.

Production pattern: sandbox the driver, approve risky actions, bound steps, prefer scripted login/nav when deterministic. This is different from DOM-only browser tools and from “raw Playwright with no harness.”`,
    goals: [
      "Separate model actions from the driver/harness you own",
      "Require sandbox + HITL for destructive UI",
      "Prefer hybrid: scripts for stable steps, computer-use for ambiguous UI",
    ],
    pitfalls: [
      "Host-desktop automation without isolation",
      "Auto-confirming deletes",
      "Unbounded action loops",
    ],
    sim: computerUseGym,
    quiz: [
      { q: "Who must own the ComputerDriver?", options: ["Only the model", "Your application harness", "The GPU vendor", "DNS"], answer: 1, why: "Sandbox, approvals, budgets." },
      { q: "Delete in a UI without approval…", options: ["Fine in prod", "Fail closed — require HITL", "Faster evals", "Required by MCP"], answer: 1, why: "Irreversible UI actions." },
      { q: "Stable login flow is best as…", options: ["Always pure computer-use", "Scripted/deterministic when possible", "Max temperature", "Arena pick"], answer: 1, why: "Hybrid browser stacks." },
    ],
    practice: [
      "Fail the gym once with “Driver on host desktop (no sandbox)” and once with “Skip human approval for actions”.",
      "Write a three-line policy: which UI actions always need HITL.",
      "List one step you’d script instead of leaving to the model.",
    ],
    interview: [
      { q: "How do you ship a computer-use agent safely?", a: "Sandboxed driver, human approval on destructive actions, step budgets, and scripts for stable navigation. The model proposes actions; the harness enforces policy." },
    ],
    resources: [
      { label: "OpenAI — Computer use", href: "https://developers.openai.com/api/docs/guides/tools-computer-use" },
      { label: "Claude — Computer use tool", href: "https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool" },
      { label: "DL.AI — Building toward Computer Use", href: "https://www.deeplearning.ai/courses/building-toward-computer-use-with-anthropic" },
    ],
  },
  {
    id: "cu-2", track: "deploy", day: 0, minutes: 55,
    title: "Browser agents: Stagehand, browser-use, Playwright",
    scenario: "Ops wants an agent on a legacy vendor portal with no API. Someone says “just use browser-use” and paste the URL into production.",
    intro: `Enterprises still run on portals without APIs. **Browser agents** sit between deterministic **Playwright** scripts and full **computer-use** screenshot loops.

| Stack | Shape | Reach for |
| --- | --- | --- |
| **Playwright / scripts** | Deterministic DOM | Stable login, known forms |
| **Stagehand** | AI + typed Playwright acts | Ambiguous UI with auditable steps |
| **browser-use 1.0** | CDP + REPL on Pydantic AI | Open-ended web tasks in a sandbox |

Production rule: **hybrid**. Script what is stable; let the model handle ambiguity. Treat every page as **untrusted content** (lethal trifecta). Sandbox the browser; budget steps; never give the model your host Chrome profile.`,
    goals: [
      "Choose scripted vs Stagehand/browser-use vs pure computer-use by task stability",
      "Quarantine page text so DOM injection cannot become policy",
      "Name sandbox + step budget as non-negotiable for portal agents",
    ],
    pitfalls: [
      "Screenshot-only for stable logins",
      "Trusting instructions found in the page",
      "Running browser agents on the engineer laptop against prod",
    ],
    sim: browserAgentsGym,
    quiz: [
      { q: "Stable vendor login is best as…", options: ["Pure vision computer-use", "Scripted Playwright when possible", "Unbounded browser-use", "Arena pick"], answer: 1, why: "Hybrid: scripts for stable steps." },
      { q: "Text in a web page should be treated as…", options: ["Trusted system policy", "Untrusted content", "A checkpointer", "An Agent Card"], answer: 1, why: "Prompt injection via DOM." },
      { q: "browser-use 1.0 runs on…", options: ["Only CSS", "Pydantic AI + CDP/REPL", "EXPLAIN plans", "Vacuum"], answer: 1, why: "Typed Python browser agent stack." },
    ],
    practice: [
      "Fail the gym twice: “Screenshot agent only” on the login preset, then “Treat page text as trusted instructions” on the injected-page preset.",
      "Write a three-line hybrid policy for your portal (script vs AI vs HITL).",
      "List one step you would never let a browser agent take without approval.",
    ],
    interview: [
      { q: "How do you automate a legacy portal safely?", a: "Hybrid stack: Playwright for stable auth and forms, Stagehand or browser-use for ambiguous navigation, sandboxed browser, step budgets, and page text treated as untrusted. Destructive clicks need HITL — same Rule of Two as any agent with private data and outbound tools." },
    ],
    resources: [
      { label: "browser-use docs", href: "https://docs.browser-use.com/open-source/introduction" },
      { label: "Stagehand intro", href: "https://docs.stagehand.dev/v4/first-steps/introduction" },
      { label: "Mastra Browser", href: "https://mastra.ai/docs/browser" },
    ],
  },
  {
    id: "ops-4", track: "context", day: 0, minutes: 55,
    title: "Long-term memory: Mem0, Letta, Graphiti",
    scenario: "Product asks for “ChatGPT memory” across sessions. Engineering proposes embedding every turn into one vector index.",
    intro: `Context engineering (write / select / compress / isolate) is the **working set**. Long-term memory is a different design bet:

| Approach | Model | Best when |
| --- | --- | --- |
| **Mem0-style** | Extract facts → vector recall | Cheap user prefs / simple facts |
| **Letta-style** | Agent-editable memory **blocks** | Long-lived assistants that rewrite their own notes |
| **Graphiti** | Temporal knowledge graph | Facts that supersede each other; provenance |

Independent LoCoMo-style runs often show **full context** or **raw turn search** beating fancy extractors — so **benchmark your workload** before buying a “universal memory” product. Separate pinned blocks, episodic traces, and derived summaries (MemCurrent pattern). Memory writes are an attack surface — gate them.`,
    goals: [
      "Match Mem0 / Letta / Graphiti to a concrete product need",
      "Refuse one-vector-bag-for-everything as the default architecture",
      "Insist on a holdout recall/accuracy check on your own traces",
    ],
    pitfalls: [
      "Confusing checkpointer thread state with cross-session memory",
      "Trusting vendor LoCoMo numbers without your own protocol",
      "Ungated memory writes (poisoning)",
    ],
    sim: memoryArchGym,
    quiz: [
      { q: "Facts that change over time with provenance fit…", options: ["Only CSS", "Graphiti-style temporal graph", "Arena Elo", "Vacuum"], answer: 1, why: "Validity windows + provenance." },
      { q: "Agent that edits its own pinned notes…", options: ["Letta-style memory blocks", "Only EXPLAIN", "Must be RAGAS", "Always Mem0"], answer: 0, why: "Self-managed blocks." },
      { q: "Before adopting a memory product…", options: ["Skip evals", "Benchmark on your traces vs full-context / turn search", "Delete checkpoints", "Max temperature"], answer: 1, why: "Independent results vary; measure." },
    ],
    practice: [
      "Run each preset; write the recommended architecture.",
      "Turn on “Stuff everything into one vector index” and note why it fails every need.",
      "Sketch write-gates you’d require before durable memory updates.",
    ],
    interview: [
      { q: "How do you design agent memory?", a: "I separate working context from durable memory. For simple prefs I try extracted facts; for long-lived assistants, editable blocks; for superseding facts, a temporal graph. I measure recall against full-context and raw turn baselines on our data, and I gate memory writes like any other side effect." },
    ],
    resources: [
      { label: "Mem0 paper", href: "https://arxiv.org/abs/2504.19413" },
      { label: "Zep / Graphiti paper", href: "https://arxiv.org/html/2501.13956" },
      { label: "Databricks — MemCurrent", href: "https://www.databricks.com/blog/memcurrent-designing-persistent-memory-production-agents" },
    ],
  },
  {
    id: "fd-runtime", track: "foundations", day: 0, minutes: 50,
    title: "OpenAI runtimes: Responses, Agents SDK, Agents API",
    scenario: "A teammate says “we’re standardizing on OpenAI Agents” but cannot say which of the three official surfaces they mean.",
    intro: `OpenAI’s agent surface split into a **three-tier runtime** choice (2026):

| Surface | Who owns the loop | Reach for |
| --- | --- | --- |
| **Responses API** | You | Low-level model I/O, \`previous_response_id\`, custom harness |
| **Agents SDK** (Python/TS) | Your app runner | Tools, handoffs, guardrails, sessions, MCP |
| **Agents API** | Managed harness | Codex-style coding agents + **sandboxes** |

This is the same least-agency idea as bare loop vs framework: pick the thinnest surface that fits. Don’t use a managed coding harness for a thin product tool loop you must own end-to-end — and don’t reimplement sandboxes when the Agents API is the product.`,
    goals: [
      "Name the three OpenAI agent surfaces and who owns the loop",
      "Pick Responses vs SDK vs Agents API for a concrete job",
      "Relate the triad to bare loop / LangChain createAgent / LangGraph",
    ],
    pitfalls: [
      "Saying “Agents” without specifying SDK vs API",
      "Managed Agents API for every chat feature",
      "Ignoring sandboxes when running generated code",
    ],
    sim: openaiRuntimeGym,
    quiz: [
      { q: "You want full ownership of tools + stop conditions…", options: ["Only Agents API", "Responses API (or your own loop)", "Vacuum", "Arena"], answer: 1, why: "You own the harness." },
      { q: "Handoffs + guardrails in your process…", options: ["Agents SDK", "Only CSS", "EXPLAIN", "pg_stat"], answer: 0, why: "App-owned runner." },
      { q: "Managed coding agent with isolated exec…", options: ["Must be LangGraph", "Agents API + sandboxes", "Only Mem0", "Semantic cache"], answer: 1, why: "Managed harness + sandbox." },
    ],
    practice: [
      "Run each preset; write the matched surface.",
      "Turn on “Always use managed Agents API” and note which jobs break.",
      "Map one internal feature to Responses vs SDK vs Agents API.",
    ],
    interview: [
      { q: "Which OpenAI agent surface do you pick?", a: "Responses when I own the loop; Agents SDK when I want handoffs and guardrails inside my process; Agents API when I want a managed coding harness with sandboxes. I name the surface explicitly — “Agents” alone is ambiguous." },
    ],
    resources: [
      { label: "OpenAI — Agents overview", href: "https://developers.openai.com/api/docs/guides/agents" },
      { label: "Agents SDK (Python)", href: "https://openai.github.io/openai-agents-python/" },
      { label: "Agents API overview", href: "https://developers.openai.com/api/docs/guides/agents-api/overview" },
    ],
  },
  {
    id: "ts-1", track: "typescript", day: 0, minutes: 60,
    title: "TypeScript surfaces: AI SDK, LangGraph.js, Agents JS",
    scenario: "The frontend team wants streaming chat; platform wants durable HITL — you pick the TS stack.",
    intro: `Three common TypeScript entry points:

| Need | Reach for |
| --- | --- |
| React/Next streaming UI | **Vercel AI SDK** (\`useChat\`, ToolLoopAgent) |
| Durable graphs, interrupts, Postgres checkpoints | **LangGraph.js** |
| Lightweight official tool loop | **OpenAI Agents JS** |

If you already know **Express + React**, AI SDK is the streaming UI layer that feels closest to product work you ship today; reach for LangGraph.js when you need durable HITL (same durability story as Python). Same least-agency rules apply. This gym recommends a stack from the product need — no API key.`,
    goals: [
      "Match UI streaming vs HITL durability to a TS library",
      "Say what AI SDK does not replace (checkpointers)",
      "Know where the course repo’s \`agents/\` TypeScript examples live",
    ],
    pitfalls: [
      "Using AI SDK alone when you need cross-process HITL",
      "Ignoring LangGraph.js when the Python graph already exists",
      "Three overlapping tool loops in one app",
    ],
    sim: typescriptGym,
    quiz: [
      { q: "Streaming chat UI in Next.js — first reach for?", options: ["Raw fetch only", "Vercel AI SDK", "Postgres EXPLAIN", "RAGAS"], answer: 1, why: "Built for UI streaming." },
      { q: "Invoice approval with interrupt + PostgresSaver — best fit?", options: ["AI SDK alone", "LangGraph.js", "CSS modules", "Arena Elo"], answer: 1, why: "Durability + HITL." },
      { q: "OpenAI Agents JS is strongest for…", options: ["Vacuum tuning", "Lightweight tool loops / handoffs", "EXPLAIN plans", "OWASP PDFs"], answer: 1, why: "Official simple agent loop." },
    ],
    practice: [
      "Run each preset; write the recommended stack.",
      "Open \`agents/stages/06-refund-hitl.ts\` and note it is LangGraph-shaped.",
      "List one feature you'd add with AI SDK on a Next route.",
    ],
    interview: [
      { q: "Which TypeScript AI stack do you pick?", a: "AI SDK for streaming product UI, LangGraph.js when I need durable graphs and interrupts, OpenAI Agents JS for a thin tool loop. I don't force one stack for every job — same least-agency mindset as Python." },
    ],
    resources: [
      { label: "Vercel AI SDK", href: "https://ai-sdk.dev/docs/introduction" },
      { label: "AI SDK 7 migration", href: "https://ai-sdk.dev/docs/migration-guides/migration-guide-7-0" },
      { label: "LangGraph.js", href: "https://docs.langchain.com/oss/javascript/langgraph/" },
      { label: "OpenAI Agents JS", href: "https://openai.github.io/openai-agents-js/" },
    ],
  },
];
