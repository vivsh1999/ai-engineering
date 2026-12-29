import type { Lesson } from "./types";
import { adaptGym, inferenceGym, modelsGym, pdGym, systemOneGym } from "../sims/subjects";

/** Dec 2026 field-gap subjects: models landscape, adaptation, inference & cost. */

export const MODERN_LESSONS: Lesson[] = [
  {
    id: "models-1",
    track: "models",
    day: 0,
    minutes: 75,
    title: "Models landscape (Dec 2026)",
    scenario: "Product wants one default model; finance wants cost caps; compliance wants open-weights for PII — you design a portfolio, not a religion.",
    intro: `As of late 2026, frontier APIs sit in a tight cluster: **Claude Fable 5.2**, **GPT-6.2 Astra**, and **Gemini 4 Neon** trade places by benchmark, while mid-tier (**Opus/Sonnet 5.5**, **GPT-6.2 Sol**, **Gemini Hydrogen**) carry most production volume. Open-weights (**Kimi K3.1 Pro**, **DeepSeek V4.x**, **Qwen3.8 / Qwen4 MoE**, **Mistral Large 4**, **Amazon Ergo**) matter for self-host and cost. Small / local models handle extraction and classification.

**Reasoning / adaptive-thinking** models spend test-time compute before answering — great for hard tasks, dangerous for latency budgets if you leave effort on max.

**Multimodal** (vision, realtime voice, document) is default on frontier APIs; treat media as untrusted input for security.

A newer class — **System One** (Jev / Clairic / Clef) — does *not* generate free text: typed extract/decide with probabilities. Cover that in \`models-2\` after this portfolio lesson.

This lesson is judgment: shortlist by job, measure on *your* eval set, route cheap→expensive.`,
    goals: [
      "Name frontier vs mid-tier vs open-weight vs small-model jobs",
      "Explain why multi-model portfolios beat a single default (Datadog 2026: >70% orgs use 3+ models)",
      "Pick reasoning effort / thinking level as a cost and latency knob",
    ],
    pitfalls: [
      "Picking a model from Arena Elo alone",
      "Leaving reasoning effort at max in a chat UX",
      "Ignoring license (Llama community vs MIT vs revenue-capped Qwen)",
    ],
    sim: modelsGym,
    quiz: [
      {
        q: "Best first move when choosing a model for a product feature?",
        options: ["Always take the #1 Intelligence Index model", "Shortlist by tier, then run your frozen eval set", "Fine-tune immediately", "Use only open-weights"],
        answer: 1,
        why: "Public benches are useful for shortlists; your taxonomy decides.",
      },
      {
        q: "When do open-weights usually win?",
        options: ["Never", "PII residency, unit cost at scale, or custom serving", "Only for image generation", "Only for SQL"],
        answer: 1,
        why: "Self-host / compliant / cheap serving — not vanity.",
      },
      {
        q: "Reasoning models mainly trade…",
        options: ["Disk for RAM", "Test-time compute (latency/cost) for harder-task quality", "CSS for HTML", "Postgres for Redis"],
        answer: 1,
        why: "Effort knobs burn tokens and wall-clock.",
      },
    ],
    practice: [
      "Write a three-row portfolio: extract (small), answer (mid), hard research (frontier).",
      "List one license constraint for an open model you might self-host.",
      "Sketch a gateway: cheap model first, escalate on low confidence.",
    ],
    interview: [
      {
        q: "How do you choose models in 2026?",
        a: "I maintain a portfolio: small models for structured extraction, a mid-tier default for chat/tools, frontier or high-effort reasoning for hard cases. I shortlist from independent indices, then decide with our eval suite and cost/latency SLOs. Gateways handle failover and routing. Open-weights enter for residency or unit economics.",
      },
    ],
    resources: [
      { label: "Artificial Analysis / model comparisons (Dec 2026)", href: "https://www.benchleader.com/compare" },
      { label: "Datadog — State of AI Engineering", href: "https://www.datadoghq.com/state-of-ai-engineering/" },
      { label: "InfoQ AI/ML trends 2026", href: "https://www.infoq.com/articles/ai-ml-data-engineering-trends-2026/" },
    ],
  },
  {
    id: "models-2",
    track: "models",
    day: 0,
    minutes: 70,
    title: "System One: Jev, Clairic, Clef",
    scenario: "Support wants auto-refunds from messy emails. Someone wires a chat model to “return JSON.” You propose System One instead.",
    intro: `**System One models** (Kahneman-inspired naming from TypeSafe / Cloudflare, 2026) understand language but **do not generate free text**. You send a *state* plus a typed schema; you get typed answers with probabilities/confidence — no JSON parse lottery.

Two jobs:

| Class | Examples | Input | Output |
| --- | --- | --- | --- |
| **Extraction** | **Clairic** (Cloudflare Workers AI, preview) | \`state\` + \`fields\` | typed values, spans, \`p_null\`, confidence, estimates |
| **Decision** | **Jev** (TypeSafe), **Clef** / Clef-flash (Cloudflare) | \`state\` + \`questions\` (Choice / Score / Noul) | probability per option |

Cloudflare’s production framing: **extract → decide → LLM for words**. Clairic fills values; Jev/Clef choose; a generative model only writes the reply. Input-priced, typically sub-second, and your code can HITL when confidence is low.

They are **not** a substitute for agents with tools — they replace brittle “LLM as classifier/extractor” steps inside pipelines.`,
    goals: [
      "Contrast System One vs chat-LLM structured output",
      "Chain Clairic → Jev/Clef → LLM and know when to HITL on p_null/confidence",
      "Name Jev vs Clef vs Clairic jobs without mixing their APIs",
    ],
    pitfalls: [
      "Asking Clairic to pick from a closed option set (that’s decision)",
      "Ignoring p_null / confidence and auto-acting",
      "Treating brand-new vendors as permanent — learn the pattern, pin versions",
    ],
    sim: systemOneGym,
    quiz: [
      {
        q: "System One models primarily…",
        options: ["Generate long essays", "Return typed answers without free-text generation", "Train LoRA adapters", "Replace Postgres"],
        answer: 1,
        why: "No free-text decode — schema is the interface.",
      },
      {
        q: "Best first step on a messy support email before refund/deny?",
        options: ["Max-effort frontier chat", "Clairic-style extract then Jev/Clef decide", "Fine-tune immediately", "Disable evals"],
        answer: 1,
        why: "Extract → decide → words.",
      },
      {
        q: "High p_null on an amount field should…",
        options: ["Force a refund", "Route to HITL / escalate", "Raise temperature", "Drop the checkpointer"],
        answer: 1,
        why: "Uncertainty is a product feature of System One.",
      },
    ],
    practice: [
      "Run all three presets; note when the gate is HITL vs auto.",
      "Enable “LLM JSON instead of System One” and record what goes wrong.",
      "Write a three-box diagram: Clairic fields → Clef/Jev questions → LLM reply for your product.",
    ],
    interview: [
      {
        q: "What are System One models, and when do you use them?",
        a: "They’re typed non-generative models: Clairic extracts values with confidence/p_null; Jev or Clef answer Choice/Score/Noul with probabilities. I use extract→decide for routing and guardrail steps, keep an LLM for language, and HITL when confidence is low — instead of parsing chat JSON.",
      },
    ],
    resources: [
      { label: "Clairic vs Jev vs Clef", href: "https://cognitionwire.co/guides/clairic-vs-jev-vs-clef" },
      { label: "TypeSafe — Introducing System One & Jev", href: "https://typesafe.ai/blog/introducing-system-one-models-and-jev" },
      { label: "Cloudflare Workers AI models", href: "https://developers.cloudflare.com/ai/models/" },
      { label: "system-one.dev — Clairic vs Jev", href: "https://system-one.dev/en/blog/clairic-vs-jev-clef" },
    ],
  },
  {
    id: "adapt-1",
    track: "adaptation",
    day: 0,
    minutes: 70,
    title: "Adaptation: LoRA, SFT, distillation",
    scenario: "Support wants the bot to always sound on-brand and emit a fixed JSON schema — someone says “just fine-tune.”",
    intro: `Modern curricula put a **decision gate** before PEFT: most agentic failures are context, tools, or evals — not missing weights.

When adaptation *is* right:

1. **SFT / instruction tuning** — teach format, tone, or domain phrasing on curated pairs.
2. **LoRA / QLoRA / DoRA** — low-rank adapters; merge or serve side-by-side; Unsloth/Axolotl common tooling.
3. **Distillation** — teacher (frontier) → student (small); KL on logits or response distillation; measure **$/token** before/after.

Never fine-tune to “fix” a broken RAG or missing allowlist — that contaminates the model with yesterday’s bug.`,
    goals: [
      "Apply the fine-tune vs prompt vs RAG decision gate",
      "Explain LoRA as low-rank adapters, not full retrain",
      "Describe one distillation pipeline with a cost delta metric",
    ],
    pitfalls: [
      "Fine-tuning on messy or poisoned data",
      "Skipping a holdout eval after every run",
      "Distilling without measuring student quality on the product taxonomy",
    ],
    sim: adaptGym,
    quiz: [
      {
        q: "First question before LoRA?",
        options: ["Which GPU?", "Can prompts, tools, or RAG meet the bar on evals?", "Which Arena rank?", "How big is the dataset?"],
        answer: 1,
        why: "Decision gate — adaptation is expensive to own.",
      },
      {
        q: "LoRA primarily…",
        options: ["Trains all weights from scratch", "Trains low-rank adapters on frozen (or mostly frozen) weights", "Replaces RAG", "Deletes the system prompt"],
        answer: 1,
        why: "Parameter-efficient fine-tuning.",
      },
      {
        q: "Distillation success metric should include…",
        options: ["Only loss curves", "Product eval quality + serving cost/latency delta", "Only teacher Arena score", "Only dataset size"],
        answer: 1,
        why: "Economics are the point of the student.",
      },
    ],
    practice: [
      "Write the decision gate for the on-brand JSON support bot (prompt? schema? LoRA?).",
      "Sketch teacher → synthetic data → LoRA student → eval gate.",
      "Name one contamination risk if you fine-tune on production traces with injections.",
    ],
    interview: [
      {
        q: "When do you fine-tune?",
        a: "After prompts, structured outputs, and retrieval fail a frozen eval. Then SFT/LoRA for format and style, or distill a cheaper student from a teacher. I always keep an eval harness around every run and I never use fine-tuning to paper over security or RAG bugs.",
      },
    ],
    resources: [
      { label: "AI Engineering Handbook — customization menu", href: "https://ai-eng.handbook.academy/curriculum/" },
      { label: "Hugging Face PEFT / LoRA", href: "https://huggingface.co/docs/peft/index" },
      { label: "Unsloth docs", href: "https://docs.unsloth.ai/" },
    ],
  },
  {
    id: "inf-1",
    track: "inference",
    day: 0,
    minutes: 70,
    title: "Inference, caching & cost engineering",
    scenario: "Agent traces show 100:1 input:output tokens; the bill spiked after enabling max reasoning effort and dumping full tool payloads into context.",
    intro: `2026 is widely called the **year of inference**: spend shifted to serving reasoning models, long context, and agents. Engineers own:

- **Prompt / prefix caching** — stable system+tool prefixes; Manus-style append-only contexts; 5–10× input price differences when cache hits.
- **Gateways & routing** — multi-provider portfolios, cheap-then-escalate, failover (Datadog: most orgs multi-model).
- **Serving stacks** — vLLM, SGLang, continuous batching, KV-cache, quantization for open-weights.
- **Structured outputs** — constrained decoding / schema mode so validation is not a retry tax.
- **Budgets** — max tool steps, max reasoning effort, token caps per turn.

Cost engineering is product engineering: measure $/successful task, not only $/1M tokens.`,
    goals: [
      "Name the top cost levers: cache, routing, effort, context size, tool fan-out",
      "Explain when to self-host with vLLM/SGLang vs stay on APIs",
      "Tie structured outputs to fewer retries and lower latency",
    ],
    pitfalls: [
      "Timestamps in the system prompt killing prefix cache",
      "Unbounded tool loops",
      "Optimizing tok/s while ignoring task success rate",
    ],
    sim: inferenceGym,
    quiz: [
      {
        q: "Largest API cost lever for long agent sessions?",
        options: ["Changing CSS", "Prompt/prefix caching with a stable prefix", "Adding more agents", "Disabling evals"],
        answer: 1,
        why: "Cached input is often an order of magnitude cheaper.",
      },
      {
        q: "vLLM / SGLang mainly help when…",
        options: ["You only call closed APIs", "You serve open-weights and need batching/KV efficiency", "You write SQL", "You design logos"],
        answer: 1,
        why: "Inference engines for self-hosted models.",
      },
      {
        q: "Structured outputs reduce cost by…",
        options: ["Making models smarter", "Avoiding parse failures and retry loops", "Deleting tools", "Raising temperature"],
        answer: 1,
        why: "Fewer invalid JSON retries.",
      },
    ],
    practice: [
      "An invoice-reading agent sends the same instructions and tool list on every call. List three changes that would improve its cache hit rate.",
      "Design a cascade: Haiku-class extract → Sonnet-class act → frontier only on escalate.",
      "Compute rough $/task if tool results shrink 4×.",
    ],
    interview: [
      {
        q: "How do you control LLM cost in production?",
        a: "Stable prefixes for prompt cache, route easy work to small/mid models, cap reasoning effort and tool steps, shrink tool payloads, use schema-constrained outputs, and for open-weights tune vLLM/SGLang (batching, KV, quantization). I track cost per successful task with traces.",
      },
    ],
    resources: [
      { label: "InfoQ — Inference engines 2026", href: "https://www.infoq.com/articles/ai-ml-data-engineering-trends-2026/" },
      { label: "vLLM documentation", href: "https://docs.vllm.ai/" },
      { label: "Datadog — State of AI Engineering", href: "https://www.datadoghq.com/state-of-ai-engineering/" },
    ],
  },
  {
    id: "inf-2",
    track: "inference",
    day: 0,
    minutes: 65,
    title: "P/D disaggregation & request-class routing",
    scenario: "Long-context agents make interactive latency spike whenever someone pastes a huge prompt — decode traffic shares one pool with prefills.",
    intro: `Two 2026 serving ideas that go beyond “buy a bigger GPU”:

1. **Prefill / Decode disaggregation (llm-d and friends)** — prefill is compute-heavy; decode is memory-bandwidth heavy. Separate pools, transfer KV (e.g. NIXL/RDMA), route the request so long prefills don’t stall everyone else’s tokens.
2. **Request-class / semantic routing** — coding agents send *main loop*, *subagent*, and *compaction* calls that deserve different models. Gateways like **vLLM Semantic Router (Ariadne)** record which backend answered behind one virtual model name.

Still track **$/successful task**. Disagg is optional for tiny chats; class-aware routing pays off as soon as you have multiple agent roles.`,
    goals: [
      "Explain why coupled P+D hurts interactive latency under long prefills",
      "Name main / subagent / compaction as separately routable classes",
      "Know when to keep a single pool vs introduce llm-d-style topology",
    ],
    pitfalls: [
      "Disaggregating a low-QPS toy app for résumé points",
      "One frontier model for compaction and main loop",
      "No session timeline of which backend served each call",
    ],
    sim: pdGym,
    quiz: [
      {
        q: "Prefill/decode disaggregation mainly helps when…",
        options: ["You only run tiny prompts", "Long prefills contend with interactive decode on one pool", "You disable caching", "You skip evals"],
        answer: 1,
        why: "Separate phase pools reduce interference.",
      },
      {
        q: "A coding harness shows one model name but routes compaction elsewhere. That’s…",
        options: ["Illegal", "Request-class / semantic routing behind a virtual model", "Only for voice", "A Postgres feature"],
        answer: 1,
        why: "Gateway recipes per class.",
      },
      {
        q: "First metric to watch after adding a compact-route?",
        options: ["CSS bundle size", "Whether resumed tasks keep constraints after summarization", "Arena Elo", "Disk RPM"],
        answer: 1,
        why: "Compaction quality is a product bug when wrong.",
      },
    ],
    practice: [
      "Run the “Long prompt + short answer” preset with and without “Coupled P+D on one pool” and compare the notes.",
      "Sketch a recipe: main→mid, explore-subagent→small, compact→summarizer.",
      "List one log field you’d store per call: model id + request class.",
    ],
    interview: [
      {
        q: "How do you scale inference for long-context agents?",
        a: "I separate prefill and decode when long prompts stall interactive traffic, keep KV movement explicit, and route by request class so compaction and subagents don’t share the main-loop model. I measure task success and latency percentiles, not only tok/s.",
      },
    ],
    resources: [
      { label: "llm-d — P/D disaggregation", href: "https://llm-d.ai/docs/well-lit-paths/foundations/pd-disaggregation" },
      { label: "vLLM Semantic Router", href: "https://github.com/vllm-project/semantic-router/" },
      { label: "AWS — disaggregated inference with llm-d", href: "https://aws.amazon.com/blogs/machine-learning/introducing-disaggregated-inference-on-aws-powered-by-llm-d/" },
    ],
  },
];
