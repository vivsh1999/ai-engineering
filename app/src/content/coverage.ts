/** Beginner → advanced coverage map — ordered by catalog ADLC groups. */

export type Level = "beginner" | "intermediate" | "advanced";

export interface CoverageRow {
  subject: string;
  /** Catalog stage label (Foundations, Build, …). */
  group: string;
  beginner: string;
  intermediate: string;
  advanced: string;
  status: "strong" | "good" | "growing";
}

export const COVERAGE_MAP: CoverageRow[] = [
  {
    subject: "foundations",
    group: "Foundations",
    beginner: "Tokens, messages, least agency, when not to use an agent",
    intermediate: "Five workflows, bare tool loop, stack layers",
    advanced: "A2A peer agents; OpenAI Responses/SDK/Agents API triad; cost/latency budgets",
    status: "strong",
  },
  {
    subject: "models",
    group: "Foundations",
    beginner: "Frontier vs mid vs small vs open-weight jobs",
    intermediate: "Portfolios, gateways, reasoning effort knobs",
    advanced: "System One (Jev/Clairic/Clef) extract→decide; license/residency",
    status: "strong",
  },
  {
    subject: "adaptation",
    group: "Foundations",
    beginner: "Fine-tune vs prompt vs RAG decision gate",
    intermediate: "SFT + LoRA/QLoRA mechanics",
    advanced: "Distillation pipelines with $/token deltas",
    status: "good",
  },
  {
    subject: "langchain",
    group: "Build",
    beginner: "createAgent / tool loop mental model",
    intermediate: "Structured output, runtime context, middleware",
    advanced: "Bound tenant into tools, fake-model tests, tool inventory hygiene",
    status: "strong",
  },
  {
    subject: "langgraph",
    group: "Build",
    beginner: "State, nodes, edges, reducers",
    intermediate: "Tools node, checkpoints, interrupt/resume, streaming",
    advanced: "Checkpointer vs store, Postgres durability, path evals, multi-agent caps",
    status: "strong",
  },
  {
    subject: "rag",
    group: "Knowledge & memory",
    beginner: "Retrieve → generate → cite",
    intermediate: "LlamaIndex Document/Node/QueryEngine map; hybrid search; diagnosis loop; expected chunk ids",
    advanced: "RRF+rerank, abstention, claim-level citation evals, filtered ANN; LlamaParse; Workflows vs LangGraph pick",
    status: "strong",
  },
  {
    subject: "context",
    group: "Knowledge & memory",
    beginner: "Finite token budget / measured context rot",
    intermediate: "Write / select / compress / isolate",
    advanced: "Mem0 / Letta / Graphiti picks + MemCurrent blocks; gated writes",
    status: "strong",
  },
  {
    subject: "fastapi",
    group: "Backend from MERN",
    beginner: "Express → FastAPI routes, OpenAPI mental model",
    intermediate: "Depends, Pydantic 422s, async vs blocking",
    advanced: "JWT Security deps, pools/migrations checklist",
    status: "good",
  },
  {
    subject: "graphql",
    group: "Backend from MERN",
    beginner: "REST vs GraphQL for a concrete UI",
    intermediate: "SDL types, root vs field resolvers",
    advanced: "N+1/DataLoader; Strawberry or Apollo beside REST",
    status: "good",
  },
  {
    subject: "postgres",
    group: "Backend from MERN",
    beginner: "Mongo documents → tables; find/populate → SQL",
    intermediate: "EXPLAIN loop, indexes, keyset, MVCC/locks",
    advanced: "pgvector recall@k, iterative scans, indexable ORDER BY",
    status: "strong",
  },
  {
    subject: "evals",
    group: "Test & secure",

    beginner: "Error analysis before dashboards",
    intermediate: "Taxonomy → trajectory gates → CI",
    advanced: "One judge per criterion, holdouts, online sampling loop",
    status: "strong",
  },
  {
    subject: "security",
    group: "Test & secure",
    beginner: "Untrusted text can steer tools",
    intermediate: "Allowlists, hierarchy, HITL, memory gates",
    advanced: "Rule of Two + lethal trifecta removal; assume total compromise",
    status: "strong",
  },
  {
    subject: "deploy",
    group: "Ship & operate",
    beginner: "Checklist before push",
    intermediate: "Checkpointer, CI gate, authz, secrets",
    advanced: "OTel GenAI; computer-use + browser agents; sandboxes; Temporal/Inngest",
    status: "strong",
  },
  {
    subject: "inference",
    group: "Ship & operate",
    beginner: "Prompt cache + token budgets",
    intermediate: "Cheap→expensive routing; structured outputs",
    advanced: "llm-d P/D disagg; request-class / semantic routing; $/task",
    status: "strong",
  },
  {
    subject: "mcp",
    group: "Interfaces",
    beginner: "Host / client / server",
    intermediate: "Allowlists, namespaces, untrusted descriptions",
    advanced: "Agent Skills + MCP Skills digests; tool poisoning controls",
    status: "strong",
  },
  {
    subject: "voice",
    group: "Interfaces",
    beginner: "Chained STT→LLM→TTS vs realtime",
    intermediate: "Product constraint table, HITL on live calls",
    advanced: "Cascade as production default, barge-in evals, audit trails",
    status: "good",
  },
  {
    subject: "typescript",
    group: "Interfaces",
    beginner: "Pick surface by job (UI / HITL / simple loop)",
    intermediate: "AI SDK ToolLoopAgent, stopWhen, structured Output",
    advanced: "Tenant-bound tools, vendored MCP schemas, Zod contracts",
    status: "strong",
  },
  {
    subject: "review",
    group: "Assessment",
    beginner: "Four-part answer: decision → mechanism → evidence → limit",
    intermediate: "Timed drill across stack topics with honest ratings",
    advanced: "Tie each rule to a lab number; name what you would monitor next",
    status: "good",
  },
];
