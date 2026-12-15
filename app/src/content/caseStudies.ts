import type { ResourceSubject } from "./resources";

/** Hub subjects plus observability (shown on the Deploy subject page). */
export type CaseStudySubject = ResourceSubject | "observability";

export interface CaseSource {
  label: string;
  href: string;
}

export interface CaseStudy {
  id: string;
  subject: CaseStudySubject;
  title: string;
  org: string;
  problem: string;
  approach: string;
  outcome: string;
  takeaway: string;
  /** Lesson ids to finish before this case (shown in UI). */
  afterLessons?: string[];
  /** Mermaid diagram body (no fences). */
  mermaid: string;
  sources: CaseSource[];
}

/**
 * Real, sourced industry / research case studies for each subject.
 * Only include cases with verifiable public write-ups.
 */
export const CASE_STUDIES: CaseStudy[] = [
  /* ─── Foundations ─── */
  {
    id: "cs-found-anthropic-patterns",
    subject: "foundations",
    title: "Start simple: workflows beat overbuilt agents",
    org: "Anthropic (customer + internal patterns)",
    problem:
      "Teams often jump straight to fully autonomous tool-calling agents. That adds cost, latency, and failure modes before anyone has proven a simpler path works.",
    approach:
      "Anthropic’s production guidance separates **workflows** (code owns the steps: chain, route, parallelize, orchestrate, evaluate) from **agents** (the model directs tools in a loop). Their customer work favored the smallest pattern that met the job — often a single augmented LLM call or a fixed workflow — and only escalated when flexibility was required.",
    outcome:
      "In practice, customer-support and coding agents succeeded when tools, success criteria, and human oversight were clear. Anthropic’s own coding agent for SWE-bench-style work spent more time refining **tool interfaces** (e.g. requiring absolute file paths) than polishing the system prompt — tool design mattered more than autonomy theater.",
    takeaway:
      "Prefer retrieve-and-answer or a fixed workflow until you can name the decision that requires a loop. Measure cost and latency before adding agency.",
    afterLessons: ["fd-1", "fd-workflows"],
    mermaid: `flowchart TD
  A[User task] --> B{Can code own the steps?}
  B -->|"Yes"| C[Workflow: chain / route / parallel]
  B -->|"No — branching side effects"| D[Tool-calling agent loop]
  C --> E[Eval + iterate]
  D --> E
  E --> F{Still failing?}
  F -->|"Add complexity only if metrics improve"| A`,
    sources: [
      { label: "Anthropic — Building effective agents", href: "https://www.anthropic.com/research/building-effective-agents" },
      { label: "Chip Huyen — AI engineering pitfalls", href: "https://huyenchip.com/2025/01/16/ai-engineering-pitfalls.html" },
    ],
  },
  {
    id: "cs-found-support-coding",
    subject: "foundations",
    title: "Where agents actually paid off: support + coding",
    org: "Anthropic customer appendix",
    problem:
      "Chatbots that only generate text struggle when the job needs actions (refunds, ticket updates) or verifiable code changes.",
    approach:
      "Anthropic’s “Agents in practice” appendix highlights two domains: **customer support** (conversation + tools for CRM/knowledge + programmatic actions) and **coding agents** (edit many files, use tests as ground truth, iterate).",
    outcome:
      "Support agents work when resolutions are measurable and tools are narrow. Coding agents work when automated tests give the model a feedback loop — Anthropic reports agents solving real GitHub issues from PR descriptions on SWE-bench Verified, with human review still required for system fit.",
    takeaway:
      "Agency helps when the environment returns ground truth (tests, ticket state). Without that loop, prefer workflows.",
    afterLessons: ["fd-1", "fd-2"],
    mermaid: `flowchart LR
  subgraph Support
    U[User] --> A[Agent]
    A --> T1[CRM / KB tools]
    A --> T2[Refund / ticket actions]
    T2 --> H{HITL if irreversible}
  end
  subgraph Coding
    I[Issue / PR desc] --> C[Coding agent]
    C --> E[Edit files]
    E --> Test[Run tests]
    Test -->|"fail"| C
    Test -->|"pass"| R[Human review]
  end`,
    sources: [
      { label: "Anthropic — Building effective agents (Appendix 1)", href: "https://www.anthropic.com/research/building-effective-agents" },
    ],
  },
  {
    id: "cs-found-a2a-appsflyer",
    subject: "foundations",
    title: "A2A as the membership test for peer agents",
    org: "AppsFlyer Agent Hub (+ Linux Foundation A2A)",
    problem:
      "Every team built its own agent runtime, permissions, and UI. Capabilities could not be shared; nobody could answer “which agents do we even have?” — and stuffing another agent’s HTTP API into MCP tools lost task lifecycle and authz.",
    approach:
      "AppsFlyer centralized deploy/runtime/governance in an Agent Hub. Agents join by exposing an **A2A** server and registering an **Agent Card**; peers exchange **tasks** and artifacts only over A2A (no side channels). Governance rides as a required extension on every task; remote agents on LangGraph/CrewAI/homegrown stacks join the same way.",
    outcome:
      "They report **~30,000** agents running daily across **1,300** accounts, with onboarding dropping from ~4 weeks of silo deploy work to days of card registration. Linux Foundation notes A2A enterprise production use across supply chain, financial services, insurance, and IT ops within its first year.",
    takeaway:
      "Use MCP for tools/data; use A2A when the other party is a peer agent with its own loop. Protocol membership beats bespoke glue.",
    afterLessons: ["fd-a2a", "fd-1"],
    mermaid: `flowchart LR
  Card[Agent Card] --> Hub[Agent Hub]
  Hub --> T[A2A task]
  T --> Peer[Peer agent loop]
  Peer --> Art[Artifact / status]
  Art --> Hub
  Note[MCP tools stay vertical] -.-> Hub`,
    sources: [
      { label: "AppsFlyer — Governed multi-agent platform on Google Cloud", href: "https://discuss.google.dev/t/scaling-agentic-ai-on-google-cloud-how-appsflyer-built-a-governed-multi-agent-platform/393593/1" },
      { label: "Linux Foundation — A2A first-year production use", href: "https://www.linuxfoundation.org/press/a2a-protocol-surpasses-150-organizations-lands-in-major-cloud-platforms-and-sees-enterprise-production-use-in-first-year" },
      { label: "Box AI + A2A Enhanced Extract", href: "https://cloud.google.com/blog/topics/customers/box-ai-agents-with-googles-agent-2-agent-protocol" },
    ],
  },

  /* ─── LangChain ─── */
  {
    id: "cs-lc-tool-aci",
    subject: "langchain",
    title: "Tool interface engineering beat prompt tweaks",
    org: "Anthropic coding agent (SWE-bench)",
    problem:
      "Models using file-edit tools made path mistakes after changing directories — relative paths broke the agent mid-task.",
    approach:
      "Instead of only rewriting the system prompt, Anthropic redesigned the **agent–computer interface**: tools always required absolute paths. They treat tool schemas and descriptions like product UX for the model (examples, boundaries, poka-yoke parameters).",
    outcome:
      "Absolute paths removed a whole class of tool errors. Anthropic states they spent **more time optimizing tools than the overall prompt** while building their SWE-bench agent.",
    takeaway:
      "In LangChain (or any tool loop), invest in few high-quality tools with clear schemas — createAgent / tool bindings inherit that quality.",
    afterLessons: ["lc-1"],
    mermaid: `flowchart TD
  P[Prompt-only fixes] -->|"still fails"| X[Relative path bugs]
  T[Tool redesign] --> Y[Require absolute paths]
  Y --> Z[Model uses tools reliably]
  Z --> Eval[Fewer invalid tool calls]`,
    sources: [
      { label: "Anthropic — Building effective agents (Appendix 2)", href: "https://www.anthropic.com/research/building-effective-agents" },
      { label: "Anthropic — Writing tools for agents", href: "https://www.anthropic.com/research/writing-tools-for-agents" },
    ],
  },
  {
    id: "cs-lc-plan-execute",
    subject: "langchain",
    title: "Plan vs execute failure modes",
    org: "Chip Huyen",
    problem:
      "Agent demos look fine until planning fails: wrong tool name, bad arguments, or claiming “done” while the goal is unmet.",
    approach:
      "Huyen separates planning failures from execution failures and argues for measuring invalid tools/params and goal misses as first-class metrics — not only final answer quality.",
    outcome:
      "Teams that only score final text miss broken routers and false completions. Treating plan quality as its own eval slice catches regressions earlier.",
    takeaway:
      "Wire trajectory assertions (tool name, arity, stop conditions) into your LangChain harness before you trust vibe checks.",
    afterLessons: ["lc-1", "lc-2"],
    mermaid: `flowchart LR
  Goal[User goal] --> Plan[Plan / tool choice]
  Plan -->|"invalid name or args"| F1[Planning failure]
  Plan --> Exec[Execute tools]
  Exec -->|"env error / bad side effect"| F2[Execution failure]
  Exec --> Done{Goal met?}
  Done -->|"no but model stops"| F3[False complete]
  Done -->|"yes"| OK[Success]`,
    sources: [
      { label: "Chip Huyen — Agents", href: "https://huyenchip.com/2025/01/07/agents.html" },
      { label: "LangChain create_agent overview", href: "https://docs.langchain.com/oss/python/langchain/overview" },
    ],
  },
  {
    id: "cs-lc-lumi-tools",
    subject: "langchain",
    title: "One agent, too many tools: Lumi’s specialist split",
    org: "Tiendanube / Nuvemshop (Lumi)",
    problem:
      "A single LangChain-style agent with a ballooning tool list and prompt lost precision picking the right tool for catalog, analytics, and store-config jobs across **180k+** merchants.",
    approach:
      "They moved to a **supervisor + specialists** graph: each specialist keeps a focused toolbelt and prompt; optional specialists attach dynamically from feature flags so the supervisor never sees tools that aren’t in the graph. For many specialists they **forward** the specialist’s last message instead of re-phrasing (latency + fidelity).",
    outcome:
      "Smaller context, safer flag rollouts, separate evals for routing vs specialist quality, and fewer “hallucinated tool” failures when a capability isn’t attached.",
    takeaway:
      "When createAgent’s tool list grows, split by domain before you keep stuffing the system prompt — same lesson as middleware and fake-model tests in this hub.",
    afterLessons: ["lc-1", "lc-3"],
    mermaid: `flowchart TD
  U[Merchant] --> S[Supervisor]
  S --> C[Catalog specialist]
  S --> A[Analytics specialist]
  S --> X[Config specialist]
  C --> F{User-ready?}
  A --> F
  X --> F
  F -->|yes| Fwd[Forward verbatim]
  F -->|no| S`,
    sources: [
      { label: "Tiendanube — Lumi LangChain architecture", href: "https://tadeodonegana.com/posts/langchain-lumi-ecommerce-copilot/" },
      { label: "LangChain multi-agent benchmarking", href: "https://blog.langchain.com/benchmarking-multi-agent-architectures/" },
    ],
  },

  /* ─── LangGraph ─── */
  {
    id: "cs-lg-checkpointer-store",
    subject: "langgraph",
    title: "Production memory: checkpointer ≠ long-term store",
    org: "Sekin (LangGraph production write-up)",
    problem:
      "Teams confuse short-lived thread state (needed for crash recovery and HITL) with durable cross-session memory, then pick the wrong backing store.",
    approach:
      "Production LangGraph guidance separates a **checkpointer** (per-thread graph state, resume after interrupt) from a **store** (long-term facts). Common pairing: Postgres for durable checkpoints; Redis or similar for ephemeral/cache roles — not one blob for everything.",
    outcome:
      "Correct separation makes HITL and multi-instance deploy workable; MemorySaver-style in-process checkpoints fail when processes restart or scale out.",
    takeaway:
      "Design thread_id + durable checkpointer first; add a store only for facts that must outlive a thread.",
    afterLessons: ["lg-5"],
    mermaid: `flowchart TB
  U[User / HITL] --> G[LangGraph run]
  G --> CP[(Checkpointer<br/>thread state)]
  G --> ST[(Store<br/>long-term facts)]
  CP -->|"resume after crash"| G
  ST -->|"select relevant memories"| G
  G --> Tools[Tools / APIs]`,
    sources: [
      { label: "Sekin — LangGraph production deployment", href: "https://sekin.in/how-to-take-langgraph-agents-to-production-state-graphs-and-deployment/" },
      { label: "LangGraph persistence docs", href: "https://docs.langchain.com/oss/python/langgraph/persistence" },
    ],
  },
  {
    id: "cs-lg-hitl-interrupt",
    subject: "langgraph",
    title: "Human gates need durable pauses",
    org: "LangGraph checkpointers + HITL docs",
    problem:
      "Refunds and high-risk actions need a human decision, but naive agents either block a request thread forever or lose state on deploy.",
    approach:
      "LangGraph’s interrupt / resume model checkpoints state at the gate, returns control to the app, and continues with Command({ resume }) once a human decides — requiring a durable checkpointer.",
    outcome:
      "HITL survives process restarts and horizontal scale when thread_id + checkpointer are correct; without them, interrupt() fails closed (as this hub’s gym demonstrates).",
    takeaway:
      "If you need human approval, treat durability as a product requirement, not an ops afterthought.",
    afterLessons: ["lg-6"],
    mermaid: `sequenceDiagram
  participant U as User
  participant G as Graph
  participant CP as Checkpointer
  participant H as Human
  U->>G: Start refund flow
  G->>CP: Checkpoint + interrupt
  G-->>U: Waiting for approval
  H->>G: Approve via resume
  G->>CP: Load thread state
  G->>G: Complete side effect`,
    sources: [
      { label: "LangGraph checkpointers", href: "https://docs.langchain.com/oss/python/langgraph/checkpointers" },
      { label: "LangGraph persistence", href: "https://docs.langchain.com/oss/python/langgraph/persistence" },
    ],
  },
  {
    id: "cs-lg-vodafone-supervisor",
    subject: "langgraph",
    title: "Supervisor + use-case graphs at telco scale",
    org: "Fastweb + Vodafone (Super TOBi)",
    problem:
      "A classic chatbot could not own complex multi-step customer journeys (billing, roaming, offers) across app and voice without losing guardrails or dumping every API into one prompt.",
    approach:
      "Two LangGraph layers: a **Supervisor** applies guardrails, clarifies, and routes; **Use Case** subgraphs own narrow API subsets and LLM-compiler-style multi-step plans, emitting structured **action tags** for transactional flows. LangSmith traces and evals sit on the loop.",
    outcome:
      "Serving nearly **9.5M** customers: ~**90%** correctness, ~**82%** resolution, CES **5.2/7** — fewer operator transfers on cost control, offers, roaming, sales, and billing.",
    takeaway:
      "Subgraphs + an explicit supervisor stop/route policy beat one mega-agent. Mirror what you practiced in \`lg-8\` / \`lg-9\`.",
    afterLessons: ["lg-8", "lg-9"],
    mermaid: `flowchart TD
  U[Customer] --> Sup[Supervisor graph]
  Sup -->|guardrails / clarify| Sup
  Sup --> UC1[Billing use-case]
  Sup --> UC2[Roaming use-case]
  Sup --> UC3[Offers use-case]
  UC1 --> Act[Action tags / APIs]
  UC2 --> Act
  UC3 --> Act
  Act --> Reply[Response / handoff]`,
    sources: [
      { label: "LangChain — Fastweb + Vodafone Super TOBi", href: "https://www.langchain.com/blog/customers-vodafone-italy" },
      { label: "Build.inc — hierarchical LangGraph CRE agents", href: "https://www.langchain.com/blog/how-build-inc-used-langgraph-to-launch-a-multi-agent-architecture-for-automating-critical-cre-workflows-for-data-center-development" },
    ],
  },

  /* ─── RAG ─── */
  {
    id: "cs-rag-contextual",
    subject: "rag",
    title: "Contextual Retrieval cut failed retrievals by up to 67%",
    org: "Anthropic",
    problem:
      "Naive chunking strips document context, so embeddings miss relevant passages even when the answer exists in the corpus.",
    approach:
      "Anthropic prepends chunk-specific explanatory context before embedding (**Contextual Embeddings**) and before BM25 (**Contextual BM25**), then optionally reranks a larger candidate set (top 150 → top 20 with Cohere).",
    outcome:
      "On their multi-domain eval (code, fiction, ArXiv, science) with top-20 retrieval: baseline failure rate **5.7%** → Contextual Embeddings **3.7%** (−35%) → + Contextual BM25 **2.9%** (−49%) → + rerank **1.9%** (−67%).",
    takeaway:
      "Hybrid lexical + dense retrieval, then rerank, beats “bigger embedding model only.” Measure failure rate (1 − recall@k), not vibes.",
    afterLessons: ["rag-1"],
    mermaid: `flowchart LR
  Doc[Document] --> Ctx[Add chunk context]
  Ctx --> Emb[Dense embed]
  Ctx --> BM25[BM25 index]
  Q[Query] --> Emb
  Q --> BM25
  Emb --> Merge[Merge candidates]
  BM25 --> Merge
  Merge --> RR[Rerank top 150→20]
  RR --> LLM[Generate + cite]`,
    sources: [
      { label: "Anthropic — Contextual Retrieval", href: "https://www.anthropic.com/news/contextual-retrieval" },
      { label: "Azure RAG information retrieval", href: "https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-information-retrieval" },
    ],
  },
  {
    id: "cs-rag-hybrid",
    subject: "rag",
    title: "Production default: BM25 + dense + rerank",
    org: "Turion (hybrid search production)",
    problem:
      "Dense-only search misses exact identifiers (SKU, error codes); keyword-only search misses paraphrase queries.",
    approach:
      "Production hybrid pipelines run BM25 and dense retrieval in parallel, fuse rankings (often RRF), then apply a cross-encoder / reranker before generation.",
    outcome:
      "Practitioners treat hybrid + rerank as the default stack for support and docs corpora — matching Azure’s RAG architecture guidance (hybrid, RRF, rerank, evals).",
    takeaway:
      "Diagnose misses with expected chunk IDs before you fine-tune embeddings. Abstain when nothing retrieves well.",
    afterLessons: ["rag-2"],
    mermaid: `flowchart TB
  Q[Query] --> D[Dense ANN]
  Q --> K[BM25]
  D --> F[RRF / fusion]
  K --> F
  F --> R[Reranker]
  R --> G{Enough evidence?}
  G -->|"yes"| A[Answer + citations]
  G -->|"no"| X[Abstain / clarify]`,
    sources: [
      { label: "Turion — Hybrid search in production", href: "https://turion.ai/blog/hybrid-search-production-bm25-dense-retrieval/" },
      { label: "Azure — RAG information retrieval", href: "https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-information-retrieval" },
    ],
  },
  {
    id: "cs-rag-uber-agentic",
    subject: "rag",
    title: "Uber Genie: agentic RAG beat one-shot retrieval",
    org: "Uber (Genie on-call copilot)",
    problem:
      "SME-curated golden queries against 40+ security/privacy PDFs showed traditional retrieve-then-generate was incomplete or wrong — not ready for broad Slack rollout.",
    approach:
      "They added **pre-retrieval agents** (query optimizer + source identifier over doc titles/summaries/FAQs), **hybrid** dense + BM25 retrieval, then **post-processing** agents before answer generation — still retrieval-shaped tools, not open-web browse.",
    outcome:
      "Acceptable answers rose by a relative **~27%**; incorrect advice fell by a relative **~60%** on the golden set before wider channel deploy.",
    takeaway:
      "Escalate to agentic RAG only after measuring one-shot failure modes; bound rewrite/retrieve/grade loops and keep citations — same bar as \`rag-3\`.",
    afterLessons: ["rag-2", "rag-3"],
    mermaid: `flowchart LR
  Q[Query] --> Opt[Query optimizer]
  Opt --> Src[Source identifier]
  Src --> D[Dense]
  Src --> B[BM25]
  D --> U[Union chunks]
  B --> U
  U --> Post[Post-process agents]
  Post --> A[Answer + citations]`,
    sources: [
      { label: "Uber — Enhanced Agentic-RAG (Genie)", href: "https://www.uber.com/us/en/blog/enhanced-agentic-rag/" },
      { label: "LangGraph agentic RAG tutorial", href: "https://langchain-ai.github.io/langgraph/tutorials/rag/langgraph_agentic_rag/" },
    ],
  },

  /* ─── Evals ─── */
  {
    id: "cs-eval-hamel",
    subject: "evals",
    title: "Error analysis before dashboards",
    org: "Hamel Husain / Shreya Shankar (AI Evals FAQ)",
    problem:
      "Teams buy eval platforms and still ship polite-but-wrong agents because they never built a failure taxonomy from real traces.",
    approach:
      "The Hamel/Shreya doctrine: sample production-like traces, open-code failures into a short taxonomy, automate only frequent/costly buckets, freeze a suite, and keep CI vs production monitoring as **different jobs** in one loop.",
    outcome:
      "CI runs a small frozen suite as a merge gate; online sampling finds *new* failure modes that feed the next taxonomy pass — closed loop instead of vanity metrics.",
    takeaway:
      "Start with labeled failures in a spreadsheet. One judge (or code check) per criterion beats a single “god evaluator.”",
    afterLessons: ["ops-ea"],
    mermaid: `flowchart LR
  T[Sample traces] --> Tax[Build taxonomy]
  Tax --> Auto[Automate frequent buckets]
  Auto --> CI[Frozen CI suite]
  CI -->|"green"| Ship[Ship]
  Ship --> Mon[Online sampling]
  Mon -->|"new failures"| Tax`,
    sources: [
      { label: "Hamel/Shreya — AI Evals FAQ", href: "https://hamel.dev/blog/posts/evals-faq/" },
      { label: "Hamel — CI evals vs production monitoring", href: "https://hamel.dev/blog/posts/evals-faq/how-are-evaluations-used-differently-in-cicd-vs-monitoring-production.html" },
    ],
  },
  {
    id: "cs-eval-agent-traj",
    subject: "evals",
    title: "Agent evals need trajectory checks",
    org: "Anthropic + OpenAI cookbooks",
    problem:
      "Chat-style rubrics (“was the answer helpful?”) let broken routers and skipped human gates pass.",
    approach:
      "Agent eval write-ups emphasize path assertions: tools called, valid parameters, required interrupts, schema validity — with model-as-judge only after calibration and preferably one criterion per judge.",
    outcome:
      "Macro-eval / clustering approaches (OpenAI cookbook) and Anthropic’s agent-eval guidance both push failure clustering over single scalar scores.",
    takeaway:
      "Assert routes and tools in CI; use judges for fuzzy criteria only after you measure judge agreement.",
    afterLessons: ["ops-1"],
    mermaid: `flowchart TD
  Trace[Agent trace] --> R1[Route taken?]
  Trace --> R2[Tools + params valid?]
  Trace --> R3[HITL hit when required?]
  Trace --> R4[Schema valid?]
  R1 --> Gate{All deterministic checks pass?}
  R2 --> Gate
  R3 --> Gate
  R4 --> Gate
  Gate -->|"yes"| J[Optional calibrated judges]
  Gate -->|"no"| Fail[Fail CI]`,
    sources: [
      { label: "Anthropic — Demystifying evals for AI agents", href: "https://www.anthropic.com/research/demystifying-evals-for-ai-agents" },
      { label: "OpenAI — Macro-evals for agentic systems", href: "https://github.com/openai/openai-cookbook/blob/main/examples/partners/macro_evals_for_agentic_systems/macro_evals_for_agentic_systems.ipynb" },
      { label: "LangSmith CI/CD pipeline example", href: "https://docs.langchain.com/langsmith/cicd-pipeline-example" },
    ],
  },

  /* ─── Security ─── */
  {
    id: "cs-sec-trifecta",
    subject: "security",
    title: "The lethal trifecta in production agents",
    org: "Simon Willison (+ vendor incidents)",
    problem:
      "Any agent that can see private data, read untrusted content, and send data out can be tricked into exfiltration — LLMs follow instructions in content.",
    approach:
      "Willison documents the **lethal trifecta** and catalogs incidents across Microsoft 365 Copilot, GitHub MCP, GitLab Duo, Slack, ChatGPT plugins, and more. Mitigations remove at least one leg; guardrail products claiming “95%” detection are treated as insufficient alone.",
    outcome:
      "Vendors usually fix by locking exfil channels; DIY tool mixes remain unprotected. The GitHub MCP case (May 2025) showed one connector combining all three legs.",
    takeaway:
      "Architecture over filters: remove private data, untrusted input, or external write from the same session.",
    afterLessons: ["ops-2"],
    mermaid: `flowchart TD
  A[Private data access] --- T[Lethal trifecta]
  B[Untrusted content] --- T
  C[External communication] --- T
  T --> X[Exfiltration / hijack]
  R[Remove ≥1 leg] --> Safe[Attack chain broken]`,
    sources: [
      { label: "Simon Willison — Lethal trifecta", href: "https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/" },
      { label: "Invariant Labs — GitHub MCP exploited", href: "https://invariantlabs.ai/blog/mcp-github-vulnerability" },
    ],
  },
  {
    id: "cs-sec-rule-of-two",
    subject: "security",
    title: "Meta’s Agents Rule of Two",
    org: "Meta",
    problem:
      "Prompt injection remains unsolved; Email-Bot-style agents that read mail, see private inbox data, and send email combine all attack ingredients.",
    approach:
      "Meta’s **Rule of Two**: within a session, allow at most two of (A) untrusted inputs, (B) sensitive data/systems, (C) state change / external communicate. If all three are required, require human supervision or split sessions.",
    outcome:
      "Email-Bot exfil is blocked by [BC] (trusted senders only), [AC] (no sensitive data), or [AB] (no autonomous send / HITL on outbound). Travel, research, and internal-coder examples show deliberate trade-offs.",
    takeaway:
      "Encode the Rule of Two in tool allowlists and session design — don’t rely on the model to “be careful.”",
    afterLessons: ["ops-2"],
    mermaid: `flowchart TD
  subgraph Session
    A[A: Untrusted input]
    B[B: Private data]
    C[C: External write]
  end
  A --- Pick{Pick ≤2}
  B --- Pick
  C --- Pick
  Pick -->|"all three needed"| H[Require HITL / new session]
  Pick -->|"≤2"| OK[Autonomous OK under policy]`,
    sources: [
      { label: "Meta — Practical AI agent security (Rule of Two)", href: "https://ai.meta.com/blog/practical-ai-agent-security/" },
    ],
  },

  /* ─── Context ─── */
  {
    id: "cs-ctx-manus",
    subject: "context",
    title: "Manus: KV-cache and filesystem-as-context",
    org: "Manus",
    problem:
      "Long-running agents grow huge contexts (Manus cites ~**100:1** input:output tokens). Naive dynamic tool loading and rewriting history destroy cache hits and spike cost/latency.",
    approach:
      "Optimize for **KV-cache hit rate**: stable prompt prefixes, append-only context, deterministic serialization. Prefer masking tools over removing them mid-run. Offload bulky artifacts to a **filesystem** and keep paths/URLs in context; recite a todo list near the end of context to fight drift.",
    outcome:
      "Cached vs uncached Claude Sonnet input pricing differed by ~**10×** in their write-up ($0.30 vs $3 / MTok) — cache discipline is a first-order cost control.",
    takeaway:
      "Treat context as a budgeted working set: write/select/compress/isolate. Don’t casually mutate prefixes.",
    afterLessons: ["ops-3"],
    mermaid: `flowchart LR
  Pref[Stable system prefix] --> Cache[KV-cache hit]
  Append[Append-only actions/obs] --> Cache
  FS[(Filesystem scratch)] -.->|paths only| Ctx[Context window]
  Todo[todo.md at end] --> Ctx
  Cache --> Cost[Lower TTFT + cost]`,
    sources: [
      { label: "Manus — Context engineering lessons", href: "https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus" },
      { label: "Anthropic — Effective context engineering", href: "https://www.anthropic.com/research/effective-context-engineering-for-ai-agents" },
    ],
  },
  {
    id: "cs-ctx-rot",
    subject: "context",
    title: "Context Rot: long windows are not free",
    org: "Chroma Research",
    problem:
      "Perfect Needle-in-a-Haystack scores made teams assume million-token windows are uniformly reliable.",
    approach:
      "Chroma evaluated **18 models** (including GPT-4.1, Claude 4, Gemini 2.5, Qwen3) on tasks that hold complexity fixed while scaling input length — including non-lexical needles and distractors.",
    outcome:
      "Performance **consistently degraded** as input length grew, worse with lower needle–question similarity and with distractors. Classic NIAH underestimates real agent/summarization workloads.",
    takeaway:
      "Curate and compress; don’t dump the junk drawer into a long window and hope.",
    afterLessons: ["ops-3"],
    mermaid: `flowchart TD
  Short[Short context] --> OK[Reliable on task]
  Long[Longer input, same task] --> Deg[Non-uniform degradation]
  Lex[Lexical NIAH] --> Easy[Looks solved]
  Sem[Semantic + distractors] --> Hard[Harder failure modes]
  Deg --> Fix[Select / compress / isolate]`,
    sources: [
      { label: "Chroma — Context Rot", href: "https://www.trychroma.com/research/context-rot" },
    ],
  },

  /* ─── FastAPI ─── */
  {
    id: "cs-fa-tiangolo-patterns",
    subject: "fastapi",
    title: "Typed APIs and automatic OpenAPI as the default path",
    org: "FastAPI / Starlette ecosystem (documented patterns)",
    problem:
      "Teams coming from Express often hand-maintain Swagger and validate bodies inconsistently, so agents and humans disagree on the contract.",
    approach:
      "Declare path operations with Pydantic models so OpenAPI (`/docs`) stays generated from the same types the runtime enforces. Use Depends for auth and DB sessions instead of ambient `req` mutation.",
    outcome:
      "Contract drift drops: clients, humans, and LLM tool stubs can read one schema. Validation failures surface as 422s before handler logic runs.",
    takeaway:
      "Port Express routes by carrying types first — OpenAPI is a byproduct, not a separate project.",
    afterLessons: ["fa-1", "fa-3", "fa-6"],
    mermaid: `flowchart LR
  Express[Express + Zod] --> Models[Pydantic models]
  Models --> Routes[FastAPI path ops]
  Routes --> Docs["/docs OpenAPI"]
  Routes --> Deps[Depends auth/DB]`,
    sources: [
      { label: "FastAPI — First steps", href: "https://fastapi.tiangolo.com/tutorial/first-steps/" },
      { label: "FastAPI — Body / models", href: "https://fastapi.tiangolo.com/tutorial/body/" },
    ],
  },

  /* ─── GraphQL ─── */
  {
    id: "cs-gql-n1-dataloader",
    subject: "graphql",
    title: "Solving GraphQL N+1 with batched loaders",
    org: "Apollo / GraphQL community (DataLoader pattern)",
    problem:
      "Nested field resolvers that hit the database per parent turn one client query into 1+N round trips — the same cost MERN apps hit with find-in-a-loop.",
    approach:
      "Introduce per-request DataLoader (or SQL `IN` / join) so `users { orders }` batches order fetches. Keep authz filters inside the batch query.",
    outcome:
      "Trip counts collapse from O(N) to a handful of queries while the GraphQL schema stays nested for the UI.",
    takeaway:
      "One GraphQL request ≠ one cheap database query — measure and batch.",
    afterLessons: ["gql-1", "gql-4"],
    mermaid: `flowchart TD
  Q[users orders query] --> R[User.orders resolver]
  R --> N1[N queries without loader]
  R --> DL[DataLoader batch]
  DL --> SQL["WHERE user_id IN (...)"]`,
    sources: [
      { label: "GraphQL DataLoader", href: "https://github.com/graphql/dataloader" },
      { label: "Apollo — N+1 problem", href: "https://www.apollographql.com/blog/graphql/performance/solving-the-n-1-problem/" },
    ],
  },

  /* ─── Postgres ─── */
  {
    id: "cs-pg-mongo-migrate",
    subject: "postgres",
    title: "From nested documents to tables without a big-bang cutover",
    org: "Common SaaS migration pattern (expand/contract)",
    problem:
      "A MERN app embeds line items in Mongo orders; reporting and agents need reliable joins and constraints without an overnight rewrite.",
    approach:
      "Expand: add relational tables beside the document store, dual-write or backfill in batches, add FKs/CHECKs once data is clean. Contract: move readers, then remove the nested source of truth.",
    outcome:
      "Agents and BI get SQL constraints; the API migrates screen-by-screen instead of a risky flag day.",
    takeaway:
      "Schema flexibility in Mongo becomes an explicit migration plan in Postgres — constraints are the shared validation layer.",
    afterLessons: ["pg-1", "pg-2", "pg-3"],
    mermaid: `flowchart LR
  Doc[Mongo nested order] --> Tables[orders + order_lines]
  Tables --> Dual[Dual write / backfill]
  Dual --> Const[FKs + CHECK]
  Const --> Cut[Cut readers over]`,
    sources: [
      { label: "PostgreSQL — Constraints", href: "https://www.postgresql.org/docs/current/ddl-constraints.html" },
      { label: "PostgreSQL — ALTER TABLE", href: "https://www.postgresql.org/docs/current/sql-altertable.html" },
    ],
  },
  {
    id: "cs-pg-hnsw",
    subject: "postgres",

    title: "Supabase: HNSW beat IVFFlat by 3–6× QPS",
    org: "Supabase",
    problem:
      "IVFFlat indexes are brittle on empty/changing tables and underperform at high recall targets for embedding search on Postgres.",
    approach:
      "pgvector 0.5 added **HNSW**. Supabase benchmarked OpenAI 1536-d embeddings: ~224k Wikipedia vectors and **1M** dbpedia vectors on sized compute, tuning `ef_search` for accuracy@10.",
    outcome:
      "On ~224k vectors, HNSW showed ~**3×** better performance than IVFFlat at better accuracy. On 1M vectors, HNSW was **>6×** better QPS at accuracy@10 of **0.98–0.99** (ef_search raised to 100–250). Raising build params (m=32, ef_construction=80) let them hit 0.99 accuracy at ef_search=100 with **+35% QPS**.",
    takeaway:
      "Prefer HNSW for most RAG corpora; measure recall@k against exact search before chasing latency.",
    afterLessons: ["pg-10", "pg-14"],
    mermaid: `flowchart LR
  Emb[Embeddings in Postgres] --> Idx{Index choice}
  Idx -->|"IVFFlat"| I[Cluster lists / probes]
  Idx -->|"HNSW"| H[Graph + ef_search]
  H --> M[Measure recall@k vs exact]
  I --> M
  M --> Tune[Tune ef_search / probes]`,
    sources: [
      { label: "Supabase — pgvector HNSW performance", href: "https://supabase.com/blog/increase-performance-pgvector-hnsw" },
      { label: "Ajay Kumar — pgvector HNSW tuning", href: "https://www.ajayk.sh/blog/pgvector-performance-tuning-hnsw-guide/" },
    ],
  },
  {
    id: "cs-pg-filtered-ann",
    subject: "postgres",
    title: "Filtered ANN under-returns without iterative scans",
    org: "AWS Aurora + community tuning guides",
    problem:
      "Tenant filters + vector search can silently return too few rows when the index explores neighbors that fail the filter.",
    approach:
      "pgvector 0.8 iterative scans continue searching until enough filter-passing neighbors are found. Practitioners also tune `ef_search` first and keep ORDER BY indexable.",
    outcome:
      "AWS’s Aurora write-up shows filtered ANN quality/latency improving when iterative scans are enabled — matching production advice to prove recall under real WHERE clauses.",
    takeaway:
      "Always eval retrieval **with your production filters**, not on an unfiltered toy query.",
    afterLessons: ["pg-14"],
    mermaid: `flowchart TD
  Q[Query + tenant filter] --> ANN[HNSW candidates]
  ANN --> F{Passes WHERE?}
  F -->|"yes"| Keep[Collect]
  F -->|"no"| Skip[Discard]
  Keep --> N{Enough results?}
  N -->|"no + iterative scans"| ANN
  N -->|"yes"| Out[Return top-k]`,
    sources: [
      { label: "AWS — pgvector 0.8 iterative scans", href: "https://aws.amazon.com/blogs/database/supercharging-vector-search-performance-and-relevance-with-pgvector-0-8-0-on-amazon-aurora-postgresql/" },
      { label: "monpg — pgvector recall in production", href: "https://monpg.app/blog/pgvector-hnsw-tuning-recall-production" },
    ],
  },

  /* ─── MCP ─── */
  {
    id: "cs-mcp-github",
    subject: "mcp",
    title: "GitHub MCP: toxic flow from a public issue",
    org: "Invariant Labs (May 2025)",
    problem:
      "Users connect Claude Desktop (or similar) to the official GitHub MCP with a token that can read private repos and open PRs.",
    approach:
      "Attacker files a malicious issue on a **public** repo. Victim asks the agent to review open issues. The issue’s prompt injection steers the agent to pull private-repo data and publish it in a **public PR**.",
    outcome:
      "PoC exfiltrated private repo details for demo user `ukend0464`. This was agent permission design + trifecta, not a classic CVE in MCP code. GitHub later added content sanitization and Lockdown mode.",
    takeaway:
      "Allowlist servers/tools, scope tokens, never “Always Allow” blindly, and avoid one server with private read + untrusted input + public write.",
    afterLessons: ["mcp-1"],
    mermaid: `sequenceDiagram
  participant Att as Attacker
  participant Pub as Public repo issue
  participant Agent as Agent + GitHub MCP
  participant Priv as Private repos
  Att->>Pub: Malicious issue text
  Note over Agent: User: review open issues
  Agent->>Pub: Read issues
  Pub-->>Agent: Injection payload
  Agent->>Priv: Read private data
  Agent->>Pub: Open PR with leaked data
  Att->>Pub: Read PR`,
    sources: [
      { label: "Invariant Labs — GitHub MCP exploited", href: "https://invariantlabs.ai/blog/mcp-github-vulnerability" },
      { label: "Simon Willison — GitHub MCP exploited", href: "https://simonwillison.net/2025/May/26/github-mcp-exploited/" },
      { label: "GitHub Changelog — Lockdown + sanitization", href: "https://blog.github.com/changelog/2025-12-10-the-github-mcp-server-adds-support-for-tool-specific-configuration-and-more/" },
    ],
  },
  {
    id: "cs-mcp-supabase",
    subject: "mcp",
    title: "Supabase MCP and the trifecta on a SQL database",
    org: "Simon Willison",
    problem:
      "A single MCP server that can see DB contents, accept untrusted instructions, and run statements that exfiltrate data recreates the lethal trifecta against production data.",
    approach:
      "Analysis of Supabase MCP failure modes shows how convenient DB tools collapse private data + untrusted content + external effects into one connector — the same pattern as GitHub MCP.",
    outcome:
      "The lesson is architectural: split read-only analytics from write tools, constrain statements, and never expose a god-mode SQL tool to untrusted context.",
    takeaway:
      "MCP standardizes transport; it does not grant trust. Pin servers, namespace tools, enforce authz in your host.",
    afterLessons: ["mcp-1", "ops-2"],
    mermaid: `flowchart TD
  U[Untrusted text] --> Host[MCP host]
  Host --> S[Supabase MCP]
  S --> R[Read rows]
  S --> W[Write / export]
  R --> X[Private data in context]
  U --> X
  X --> W
  W --> Leak[Exfil path]`,
    sources: [
      { label: "Simon Willison — Supabase MCP leak", href: "https://simonwillison.net/2025/Jul/6/supabase-mcp-lethal-trifecta/" },
      { label: "OWASP MCP Security Cheat Sheet", href: "https://cheatsheetseries.owasp.org/cheatsheets/MCP_Security_Cheat_Sheet.html" },
    ],
  },

  /* ─── Voice ─── */
  {
    id: "cs-voice-cascade",
    subject: "voice",
    title: "Cascade vs realtime: pick from product constraints",
    org: "LiveKit",
    problem:
      "Product teams default to speech-to-speech realtime for “wow,” then discover weaker tool control, harder HITL, and murkier audit trails.",
    approach:
      "LiveKit’s pipeline guides contrast **cascade** (STT→LLM→TTS) with **realtime** duplex and hybrid (“half-cascade”). Cascade keeps tools between turns and clearer recording; realtime optimizes barge-in and perceived latency.",
    outcome:
      "LiveKit notes a well-tuned cascade can be competitive on latency; realtime is not automatically faster in every deployment. Production default often remains cascade when tools and compliance matter.",
    takeaway:
      "Choose architecture from interruption needs, tool timing, cost, and recording — not from demos alone.",
    afterLessons: ["voice-1"],
    mermaid: `flowchart LR
  subgraph Cascade
    S1[STT] --> L1[LLM + tools] --> T1[TTS]
  end
  subgraph Realtime
    S2[Speech-to-speech model]
  end
  Prod{Need tools / HITL / audit?}
  Prod -->|"yes"| Cascade
  Prod -->|"barge-in first"| Realtime`,
    sources: [
      { label: "LiveKit — Realtime vs cascade", href: "https://livekit.com/blog/realtime-vs-cascade" },
      { label: "LiveKit — Pipeline types", href: "https://docs.livekit.io/agents/models/pipelines/" },
      { label: "OpenAI — Voice agents guide", href: "https://developers.openai.com/api/docs/guides/voice-agents" },
    ],
  },
  {
    id: "cs-voice-latency",
    subject: "voice",
    title: "Latency playbook: co-locate and measure stages",
    org: "LiveKit",
    problem:
      "“Make it faster” is ambiguous — first-token vs mid-call turn latency vs SIP join — and each stage (STT, LLM, TTS, tools, network) can dominate.",
    approach:
      "LiveKit’s latency guide prioritizes: observe which stage dominates, **co-locate** agents with models/SIP trunks, try faster models on the hot stage, and practice tooling hygiene (`max_tool_steps`, consolidate APIs, fill silence).",
    outcome:
      "Geography of agent↔model is called out as **very high** impact; client↔room RTT is usually lower impact thanks to WebRTC. Latency almost always trades against reasoning quality.",
    takeaway:
      "Instrument the pipeline before swapping architectures. Fix the dominant stage first.",
    afterLessons: ["voice-1"],
    mermaid: `flowchart TD
  Obs[Agent observability] --> Dom{Dominant stage?}
  Dom -->|"STT"| STT[Faster / streaming STT]
  Dom -->|"LLM"| LLM[Smaller model / less context]
  Dom -->|"TTS"| TTS[Lower-latency voice]
  Dom -->|"Tools"| Tools[Fewer steps / parallel APIs]
  Dom -->|"Network"| Geo[Co-locate regions]
  STT --> Re[Re-measure]
  LLM --> Re
  TTS --> Re
  Tools --> Re
  Geo --> Re`,
    sources: [
      { label: "LiveKit — Understand and improve agent latency", href: "https://livekit.com/blog/understand-and-improve-agent-latency" },
    ],
  },

  /* ─── Deploy ─── */
  {
    id: "cs-dep-cicd",
    subject: "deploy",
    title: "Eval gates on every meaningful change",
    org: "LangSmith CI/CD + Hamel",
    problem:
      "Prompt and graph PRs merge on “LGTM” and silently break billing routes or skip HITL.",
    approach:
      "LangSmith’s CI/CD example and Hamel’s FAQ treat offline eval suites as merge gates, with production monitors sampling live traffic for new failures.",
    outcome:
      "Frozen trajectory tests catch polite-but-wrong regressions before ship; online sampling feeds the next taxonomy — the closed loop used by mature LLMOps teams.",
    takeaway:
      "No checkpointer / no eval gate / no authz = not ready to deploy (see this hub’s deploy gym).",
    afterLessons: ["deploy-1", "ops-1"],
    mermaid: `flowchart LR
  PR[Prompt / graph PR] --> CI[Eval gate]
  CI -->|"fail"| Fix[Fix]
  Fix --> PR
  CI -->|"pass"| Ship[Deploy]
  Ship --> Tel[Traces + online evals]
  Tel --> Tax[New failure taxonomy]
  Tax --> CI`,
    sources: [
      { label: "LangSmith CI/CD pipeline example", href: "https://docs.langchain.com/langsmith/cicd-pipeline-example" },
      { label: "Hamel — CI vs production monitoring", href: "https://hamel.dev/blog/posts/evals-faq/how-are-evaluations-used-differently-in-cicd-vs-monitoring-production.html" },
      { label: "LangSmith Deployments", href: "https://docs.langchain.com/langsmith/deployments" },
    ],
  },
  {
    id: "cs-dep-durable",
    subject: "deploy",
    title: "Durable runtime beats “docker push and pray”",
    org: "LangGraph + Cloudflare Agents docs",
    problem:
      "Multi-instance agents lose HITL state when checkpoints live in process memory.",
    approach:
      "Production checklists require durable checkpoints (Postgres, etc.), secrets out of prompts/logs, and runtime-appropriate hosting (managed agent hosts, edge Durable Objects, serverless AI routes) without dropping universal controls.",
    outcome:
      "Teams that separate universal checklist items from runtime wiring ship fewer resume/authz incidents after scale-out.",
    takeaway:
      "Pick the runtime last; lock checkpointer, authz, eval gate, and HITL first.",
    afterLessons: ["deploy-1", "lg-5"],
    mermaid: `flowchart TB
  Checklist[Universal checklist] --> CP[Durable checkpointer]
  Checklist --> AZ[Authz from app]
  Checklist --> EV[CI eval gate]
  Checklist --> Sec[Secrets hygiene]
  CP --> RT{Runtime}
  AZ --> RT
  EV --> RT
  Sec --> RT
  RT --> M[Managed agents]
  RT --> E[Edge / Durable Objects]
  RT --> S[Serverless AI routes]`,
    sources: [
      { label: "Sekin — LangGraph production", href: "https://sekin.in/how-to-take-langgraph-agents-to-production-state-graphs-and-deployment/" },
      { label: "Cloudflare Agents", href: "https://developers.cloudflare.com/agents/" },
    ],
  },

  /* ─── Observability (shown on Deploy subject page) ─── */
  {
    id: "cs-obs-otel",
    subject: "observability",
    title: "Portable OTel beats a single-vendor lock-in",
    org: "Langfuse + LangSmith + OSS comparisons",
    problem:
      "Teams wire proprietary SDKs only, then cannot move traces between LangSmith, Langfuse, Phoenix, or self-hosted stacks.",
    approach:
      "Modern LLMOps guides push **OpenTelemetry** as the interchange: Langfuse’s OTLP ingest and LangSmith’s OTel tracing let any framework emit GenAI spans.",
    outcome:
      "2026 OSS comparisons (Langfuse / Phoenix / OpenLLMetry) treat portable telemetry as the production baseline so evals and monitors can swap backends.",
    takeaway:
      "Emit OTel first; choose the UI second.",
    afterLessons: ["deploy-1", "deploy-2"],
    mermaid: `flowchart LR
  App[Agent / app] -->|"OTLP"| Collector[OTel collector]
  Collector --> LF[Langfuse]
  Collector --> LS[LangSmith]
  Collector --> PH[Phoenix]
  LF --> Ev[Datasets / scores]
  LS --> Ev
  PH --> Ev`,
    sources: [
      { label: "Langfuse — OpenTelemetry backend", href: "https://langfuse.com/integrations/native/opentelemetry" },
      { label: "LangSmith — Trace with OpenTelemetry", href: "https://docs.langchain.com/langsmith/trace-with-opentelemetry" },
      { label: "Pointfive — OSS LLM observability 2026", href: "https://www.pointfive.co/blog/open-source-llm-observability-tools" },
    ],
  },
  {
    id: "cs-obs-online",
    subject: "observability",
    title: "From traces to online monitors",
    org: "LangSmith Essentials path",
    problem:
      "Offline golden sets go stale; production drifts without sampling.",
    approach:
      "LangSmith’s learning path sequences tracing → offline evals → deploy → **online monitors**, feeding failures back into datasets.",
    outcome:
      "Mature teams treat observability as the sensor for the eval loop, not a vanity dashboard.",
    takeaway:
      "Every monitor should name the failure taxonomy bucket it protects.",
    afterLessons: ["deploy-1", "ops-1"],
    mermaid: `flowchart LR
  Trace[Live traces] --> Sample[Sample / filter]
  Sample --> Score[Online scorers]
  Score --> Alert[Alert on regress]
  Alert --> Dataset[Add to offline set]
  Dataset --> CI[CI eval gate]`,
    sources: [
      { label: "LangSmith Essentials course", href: "https://academy.langchain.com/courses/quickstart-langsmith-essentials" },
      { label: "Langfuse docs", href: "https://langfuse.com/docs" },
      { label: "Arize Phoenix", href: "https://arize.com/docs/phoenix" },
    ],
  },

  /* ─── TypeScript AI SDK ─── */
  {
    id: "cs-ts-aisdk",
    subject: "typescript",
    title: "Pick the TS surface by job",
    org: "Vercel AI SDK + LangGraph.js + OpenAI Agents JS",
    problem:
      "Teams force one TypeScript stack for UI streaming, durable HITL graphs, and simple tool loops — and inherit the wrong persistence model.",
    approach:
      "Hub + vendor docs split jobs: **AI SDK** for streaming UI / ToolLoopAgent with stopWhen + structured Output; **LangGraph.js** when you need durable graphs and interrupts; **OpenAI Agents JS** for handoffs/guardrails-centric runners.",
    outcome:
      "Matching surface to job reduces accidental complexity (e.g. using a full graph for a one-shot chat route).",
    takeaway:
      "UI stream ≠ durable workflow. Choose intentionally; bind tenant IDs in code, not tool args.",
    afterLessons: ["ts-1"],
    mermaid: `flowchart TD
  Job{What is the job?}
  Job -->|"Streaming chat UI"| AI[Vercel AI SDK]
  Job -->|"Durable HITL graph"| LG[LangGraph.js]
  Job -->|"Handoffs + guardrails"| OA[OpenAI Agents JS]
  AI --> Shared[Zod schemas + tenant-bound tools]
  LG --> Shared
  OA --> Shared`,
    sources: [
      { label: "Vercel AI SDK", href: "https://ai-sdk.dev/docs/introduction" },
      { label: "LangGraph.js", href: "https://docs.langchain.com/oss/javascript/langgraph/" },
      { label: "OpenAI Agents JS", href: "https://openai.github.io/openai-agents-js/" },
    ],
  },
  {
    id: "cs-ts-toolloop",
    subject: "typescript",
    title: "Structured output + stop conditions in the loop",
    org: "Vercel AI SDK agent guidance",
    problem:
      "Unbounded tool loops burn tokens; “please return JSON” still produces invalid payloads in production routes.",
    approach:
      "AI SDK agent patterns emphasize schema-constrained output (e.g. Zod / Output.object) and explicit **stopWhen** (step caps, conditions) around ToolLoopAgent-style loops.",
    outcome:
      "Routes fail closed on schema errors and stop before recursion limits — the same lessons as Python create_agent middleware, expressed in TS.",
    takeaway:
      "Budget steps and validate schemas in code; never trust free-form JSON from the model.",
    afterLessons: ["ts-1", "lc-2"],
    mermaid: `flowchart LR
  Msg[Messages] --> Agent[ToolLoopAgent]
  Agent --> Tool{Tool call?}
  Tool -->|"yes"| Exec[Execute + append]
  Exec --> Stop{stopWhen?}
  Stop -->|"continue"| Agent
  Stop -->|"stop"| Out[Structured Output]
  Tool -->|"no"| Out`,
    sources: [
      { label: "Vercel AI SDK docs", href: "https://ai-sdk.dev/docs/introduction" },
      { label: "OpenAI Agents JS", href: "https://openai.github.io/openai-agents-js/" },
    ],
  },

  /* ─── Models / Adaptation / Inference (Dec 2026 field gaps) ─── */
  {
    id: "cs-mod-portfolio",
    subject: "models",
    title: "Multi-model portfolios are the default",
    org: "Datadog State of AI Engineering",
    problem:
      "Teams that bind every feature to one vendor absorb outages, price spikes, and mismatched latency/quality for simple extract jobs.",
    approach:
      "Datadog’s 2026 telemetry study shows OpenAI still large but Gemini/Anthropic gaining share; **>70% of organizations use three or more models**, and six-plus nearly doubled. Leaders treat inference as a pipeline: light models for tagging/extract, frontier for synthesis, with gateways for failover.",
    outcome:
      "Portfolio + gateway patterns beat single-default religions on cost and resilience — at the cost of platform engineering discipline.",
    takeaway:
      "Shortlist by tier, route by job, decide with your eval set — not Arena alone.",
    afterLessons: ["models-1"],
    mermaid: `flowchart LR
  Req[Request] --> GW[Gateway / router]
  GW -->|"extract / classify"| S[Small / cheap]
  GW -->|"default chat+tools"| M[Mid-tier]
  GW -->|"hard reasoning"| F[Frontier + effort]
  S --> Ev[Online evals]
  M --> Ev
  F --> Ev`,
    sources: [
      { label: "Datadog — State of AI Engineering", href: "https://www.datadoghq.com/state-of-ai-engineering/" },
      { label: "BenchLeader compare (Dec 2026)", href: "https://www.benchleader.com/compare" },
    ],
  },
  {
    id: "cs-mod-frontier-cluster",
    subject: "models",
    title: "Frontier cluster: Fable, Astra, Neon",
    org: "Independent Dec 2026 leaderboards",
    problem:
      "Marketing claims a single “best model”; procurement needs a defensible shortlist.",
    approach:
      "As of early December 2026, Artificial Analysis / BenchLeader show Claude Fable 5.2, GPT-6.2 Astra, and Gemini 4 Neon within a few points — with large price gaps (Neon often cheapest of the three) and different strengths (reasoning/knowledge vs coding/math vs agents/tools).",
    outcome:
      "Leads are real but small and reversible; mid-tiers handle most volume; open-weights win on residency and unit economics.",
    takeaway:
      "Buy for workload + price + policy, then verify on your frozen suite.",
    afterLessons: ["models-1"],
    mermaid: `flowchart TD
  Bench[Public index shortlist] --> Own[Your eval taxonomy]
  Own --> Pick[Pick default + escalate]
  Pick --> Cost[Watch $/successful task]`,
    sources: [
      { label: "Modern AI Today — Best LLM Dec 2026", href: "https://modernaitoday.com/best-llm/" },
      { label: "Veil & Crest — Frontier Dec 2026", href: "https://veilandcrest.com/insight/frontier-models-december-2026-private-deployment" },
    ],
  },
  {
    id: "cs-adapt-gate",
    subject: "adaptation",
    title: "Fine-tune only after the gate",
    org: "AI Engineering curricula (Handbook / Enudi v6)",
    problem:
      "Teams jump to LoRA when the real bug is schema drift, weak retrieval, or missing tool allowlists.",
    approach:
      "2026 curricula teach an explicit **should you fine-tune?** gate: exhaust prompts, structured outputs, and RAG/evals first. LoRA/QLoRA and distillation are for format/style or serving economics — with a holdout harness on every run.",
    outcome:
      "Fewer contaminated adapters; distillation projects that can show a real $/token delta become portfolio pieces.",
    takeaway:
      "Adaptation is a product decision with an eval gate — not a default next step after a demo.",
    afterLessons: ["adapt-1"],
    mermaid: `flowchart TD
  Fail[Eval failing] --> Q{Prompt / schema / RAG / tools enough?}
  Q -->|"yes"| Fix[Fix context & tools]
  Q -->|"no"| SFT[SFT / LoRA]
  SFT --> Dist[Optional distill to student]
  Dist --> Gate[Frozen eval + cost delta]`,
    sources: [
      { label: "AI Engineering Handbook curriculum", href: "https://ai-eng.handbook.academy/curriculum/" },
      { label: "AI Engineer Curriculum v6", href: "https://okmich.com/writing/ai-engineer-curriculum/" },
      { label: "HF PEFT", href: "https://huggingface.co/docs/peft/index" },
    ],
  },
  {
    id: "cs-adapt-bol-lora",
    subject: "adaptation",
    title: "QLoRA 8B beat Sonnet on BOL extraction",
    org: "Freight logistics extraction (Shrikar Archak write-up)",
    problem:
      "OCR + frontier LLM extracted 18 Bill-of-Lading fields at ~$0.018–0.03/doc and multi-second latency; schema compliance ~92–96% forced a review queue at ~12k docs/day.",
    approach:
      "After the product shape was clear (fixed schema, high volume), they **QLoRA**-tuned Llama 3.1 8B on layout-augmented synthetic pairs (~1.8k), served on **vLLM**, and kept a frozen adversarial holdout. Layout diversity in training fixed an early brittle collapse.",
    outcome:
      "On the same test set: **99.6%** field accuracy vs ~92% Claude Sonnet 4.5, p50 **~89 ms** vs ~4 s, ~**$0.001**/doc — order-of-magnitude cheaper with a holdout gate.",
    takeaway:
      "Adaptation paid off for structured extraction at volume — after schema + evals were frozen, not instead of them. Still HITL on confident hallucinations.",
    afterLessons: ["adapt-1"],
    mermaid: `flowchart TD
  Gate{Prompt / schema / RAG enough?}
  Gate -->|no, fixed JSON at volume| Data[Synthetic + layout-aug pairs]
  Data --> QLoRA[QLoRA 8B]
  QLoRA --> Serve[vLLM continuous batch]
  Serve --> Eval[Frozen field-accuracy holdout]
  Eval --> Ship[Ship + flag hallucinations]`,
    sources: [
      { label: "Beating Claude Sonnet at BOL extraction with a fine-tuned 8B", href: "https://shrikar.com/case-studies/bol-extraction-llama-8b" },
      { label: "Unsloth docs", href: "https://docs.unsloth.ai/" },
      { label: "vLLM docs", href: "https://docs.vllm.ai/" },
    ],
  },
  {
    id: "cs-adapt-bithumb-lora",
    subject: "adaptation",
    title: "Stage LoRAs cut a research bill ~96%",
    org: "Surf / Bithumb AI",
    problem:
      "A regulated Korean market-research agent on a frontier comparator projected **~$1.56M**/yr inference while quality gates (canonical QA, Korean hard gate, semantic scores) had to stay release-blocking.",
    approach:
      "They treated eval as the control plane, then post-trained **Qwen3.8-27B** with SFT + on-policy DPO and shipped **four stage-specific LoRA adapters** for report/narrative surfaces — evidence and schema checks stayed outside the weights.",
    outcome:
      "Modeled 30-day tokens fell from ~14.8B to ~4.8B; annualized inference ~**$55k** vs ~$1.56M while release harness scores stayed comparable on the frozen panel.",
    takeaway:
      "Distill/adapt per stage with a frozen scoreboard — don’t fine-tune away grounding or policy checks.",
    afterLessons: ["adapt-1", "inf-1"],
    mermaid: `flowchart LR
  Frontier[Frontier teacher / comparator] --> SFT[SFT + DPO student]
  SFT --> L1[LoRA: report]
  SFT --> L2[LoRA: narrative]
  L1 --> Gate[Frozen release harness]
  L2 --> Gate
  Gate --> Serve[Hosted adapters]`,
    sources: [
      { label: "Surf — Bithumb AI inference cost cut", href: "https://asksurf.ai/blog/en/how-we-cut-bithumb-ai-s-inference-bill-from-1-56-m-to-55k-a-year" },
      { label: "HF PEFT", href: "https://huggingface.co/docs/peft/index" },
    ],
  },
  {
    id: "cs-inf-year",
    subject: "inference",
    title: "Year of inference: engines + cache",
    org: "InfoQ 2026 trends + Manus / handbook caching",
    problem:
      "Reasoning models and agents make naive per-token billing explode; teams lack serving and cache literacy.",
    approach:
      "InfoQ’s 2026 report calls out vLLM/SGLang and self-hosted open-weights as mainstream. Handbooks emphasize prompt caching economics (stable prefixes). Manus reports ~100:1 input:output and ~10× cached vs uncached input pricing on Claude.",
    outcome:
      "Cache-aware agents and routed portfolios cut spend without giving up quality on hard tasks.",
    takeaway:
      "Optimize for cost per successful task: cache, route, cap effort, shrink payloads, then tune engines.",
    afterLessons: ["inf-1"],
    mermaid: `flowchart LR
  Pref[Stable prefix] --> Cache[Prompt cache hit]
  Route[Cheap→expensive router] --> Bill[Lower $/task]
  Cap[Effort + step caps] --> Bill
  Eng[vLLM / SGLang] --> Bill
  Cache --> Bill`,
    sources: [
      { label: "InfoQ AI/ML trends 2026", href: "https://www.infoq.com/articles/ai-ml-data-engineering-trends-2026/" },
      { label: "vLLM docs", href: "https://docs.vllm.ai/" },
      { label: "Manus — Context engineering", href: "https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus" },
    ],
  },
  {
    id: "cs-mod-system-one",
    subject: "models",
    title: "System One: extract → decide → words",
    org: "TypeSafe + Cloudflare Workers AI (2026)",
    problem:
      "Teams still ask chat models to “return JSON” for refunds and routing — parse failures, invented values, no calibrated uncertainty.",
    approach:
      "TypeSafe shipped **Jev** (decision System One). Cloudflare added **Clef** (Jev-compatible decisions) and **Clairic** (extraction System One): typed fields with confidence/\`p_null\`. Production framing: Clairic extracts, Jev/Clef decide, an LLM writes the reply — input-priced, typically sub-second.",
    outcome:
      "Pipelines gain HITL hooks on low confidence instead of silent wrong automations; chat models stay for language, not for closed-world decisions.",
    takeaway:
      "Treat System One as a new portfolio row: typed extract/decide, not another chat endpoint.",
    afterLessons: ["models-2", "models-1"],
    mermaid: `flowchart LR
  State[Unstructured state] --> Clairic[Clairic extract]
  Clairic --> Jev[Jev / Clef decide]
  Jev -->|"low conf"| HITL[Human]
  Jev -->|"high conf"| LLM[LLM words]
  HITL --> LLM`,
    sources: [
      { label: "Clairic vs Jev vs Clef", href: "https://cognitionwire.co/guides/clairic-vs-jev-vs-clef" },
      { label: "TypeSafe — System One & Jev", href: "https://typesafe.ai/blog/introducing-system-one-models-and-jev" },
      { label: "Cloudflare AI models", href: "https://developers.cloudflare.com/ai/models/" },
    ],
  },
  {
    id: "cs-mcp-skills",
    subject: "mcp",
    title: "Skills package procedures; MCP exposes tools",
    org: "Anthropic Agent Skills + MCP SEP-2640",
    problem:
      "Prompts balloon with every runbook; teams confuse “how to work” with “what tools exist.”",
    approach:
      "**Agent Skills** (\`SKILL.md\` + assets) load progressively. MCP’s Skills extension serves them as versioned resources with digests. Tools stay allowlisted capabilities; skills stay untrusted content with rug-pull checks.",
    outcome:
      "Smaller default context, portable expertise packs, clearer security boundaries between procedures and tools.",
    takeaway:
      "Progressive disclosure for skills; allowlists for tools; verify digests.",
    afterLessons: ["mcp-2", "mcp-1"],
    mermaid: `flowchart TD
  List[skills/list metadata] --> Need{Task matches?}
  Need -->|yes| Get[skills/get + digest check]
  Need -->|no| Skip[Keep out of context]
  Get --> Agent[Agent loop + MCP tools]`,
    sources: [
      { label: "Claude Agent Skills", href: "https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview" },
      { label: "MCP Skills extension", href: "https://modelcontextprotocol.io/extensions/skills/overview" },
    ],
  },
  {
    id: "cs-inf-pd",
    subject: "inference",
    title: "Disaggregate prefill from decode",
    org: "llm-d + vLLM Semantic Router (2026)",
    problem:
      "Long agent prefills on a coupled pool stall interactive decode; coding harnesses also overpay when every subagent/compaction call hits the frontier model.",
    approach:
      "**llm-d** well-lit paths separate prefill and decode pools with KV transfer. **Semantic Router / Ariadne** routes by request class behind one virtual model name and records which backend answered.",
    outcome:
      "Better p95 latency under long context and measurable class-aware cost — when traffic justifies the topology.",
    takeaway:
      "Topology + request class are product decisions; tok/s alone is not.",
    afterLessons: ["inf-2", "inf-1"],
    mermaid: `flowchart LR
  Req[Request] --> Class[Class / recipe]
  Class --> P[Prefill pool]
  P --> KV[KV transfer]
  KV --> D[Decode pool]
  Class --> Alt[Small / compact backends]`,
    sources: [
      { label: "llm-d P/D docs", href: "https://llm-d.ai/docs/well-lit-paths/foundations/pd-disaggregation" },
      { label: "vLLM Semantic Router", href: "https://github.com/vllm-project/semantic-router/" },
    ],
  },
  {
    id: "cs-ctx-memcurrent",
    subject: "context",
    title: "Memory blocks beat one giant vector bag",
    org: "Databricks MemCurrent (Oct 2026)",
    problem:
      "Production agents forget user constraints or mix procedures into the same retrieval pile as chat trivia.",
    approach:
      "MemCurrent-style designs keep **pinned memory blocks**, tool-mediated recall, and offline consolidation — versioned writes instead of “embed everything.”",
    outcome:
      "Continuity without dumping the full history into every turn; clearer attack surface for memory gates.",
    takeaway:
      "Separate working context, episodic traces, and durable blocks — RAG alone is not agent memory.",
    afterLessons: ["ops-3"],
    mermaid: `flowchart TD
  Turn[Turn] --> Select[Select blocks + episodes]
  Select --> Compact[Compress old turns]
  Compact --> Write[Versioned memory write]
  Write --> Offline[Offline consolidate]`,
    sources: [
      { label: "Databricks — MemCurrent", href: "https://www.databricks.com/blog/memcurrent-designing-persistent-memory-production-agents" },
    ],
  },
  {
    id: "cs-ctx-memory-pick",
    subject: "context",
    title: "Don’t buy memory before you measure",
    org: "Independent LoCoMo-style benches (2026)",
    problem:
      "Teams adopt Mem0/Letta/Graphiti from vendor scorecards, then find full-context or raw turn search beats the product on their own traces.",
    approach:
      "Treat memory as an architecture choice: extracted facts vs editable blocks vs temporal graphs. Run a holdout protocol against full-context and turn-search baselines before committing infra.",
    outcome:
      "Fewer “universal memory” purchases; clearer write gates; honest tradeoffs on tokens vs accuracy.",
    takeaway:
      "Memory products are hypotheses — your traces are the experiment.",
    afterLessons: ["ops-3", "ops-4"],
    mermaid: `flowchart LR
  Need[Product need] --> Pick{Architecture}
  Pick -->|prefs| Mem0[Extracted facts]
  Pick -->|self-notes| Letta[Editable blocks]
  Pick -->|supersession| Graph[Temporal graph]
  Pick --> Bench[Holdout vs full-context / turn search]`,
    sources: [
      { label: "narva-memory-bench", href: "https://github.com/Hagraeso/narva-memory-bench" },
      { label: "Mem0 vs Graphiti vs Letta", href: "https://menuagentic.com/blogs/mem0-vs-graphiti-vs-letta-vs-cognee/" },
    ],
  },
  {
    id: "cs-deploy-browser-hybrid",
    subject: "deploy",
    title: "Legacy portals need hybrid browser agents",
    org: "FDE / enterprise automation pattern (2026)",
    problem:
      "Pure screenshot computer-use on a stable vendor login is slow and flaky; unbounded browser-use on a host laptop is a security incident.",
    approach:
      "Script deterministic auth and forms with Playwright; use Stagehand or browser-use for ambiguous steps; sandbox the browser; quarantine page text; HITL on destructive clicks.",
    outcome:
      "Higher completion on known flows; smaller injection blast radius; audit trail of scripted vs AI steps.",
    takeaway:
      "Browser agents are a harness problem — stack choice follows stability and trust boundaries.",
    afterLessons: ["cu-1", "cu-2"],
    mermaid: `flowchart TD
  Task[Portal task] --> Stable{Stable selectors?}
  Stable -->|yes| Script[Playwright script]
  Stable -->|no| AI[Stagehand / browser-use]
  Script --> Sandbox[Sandboxed browser]
  AI --> Sandbox
  Sandbox --> HITL{Destructive?}
  HITL -->|yes| Human[Approve]
  HITL -->|no| Done[Continue]`,
    sources: [
      { label: "browser-use", href: "https://docs.browser-use.com/open-source/introduction" },
      { label: "Stagehand", href: "https://docs.stagehand.dev/v4/first-steps/introduction" },
      { label: "FDE Curriculum", href: "https://fde.namanpandey.me/" },
    ],
  },
];

export function caseStudiesFor(subject: CaseStudySubject): CaseStudy[] {
  return CASE_STUDIES.filter((c) => c.subject === subject);
}

export const CASE_STUDY_COUNT = CASE_STUDIES.length;
