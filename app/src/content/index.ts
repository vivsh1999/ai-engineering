import { ADVANCED_LESSONS } from "./advanced";
import { AGENT_LESSONS } from "./agents";
import { FASTAPI_LESSONS } from "./fastapi";
import { GRAPHQL_LESSONS } from "./graphql";
import { MODERN_LESSONS } from "./modern";
import { PG_LESSONS } from "./postgres";
import { ELECTIVE_LESSONS } from "./subjects";
import { REVIEW_LESSONS } from "./review";
import type { CatalogGroup, Lesson, SubjectMeta, Track } from "./types";

export type { CatalogGroup, CatalogGroupId, SubjectMeta } from "./types";

export const LESSONS: Lesson[] = [
  ...ADVANCED_LESSONS,
  ...AGENT_LESSONS,
  ...FASTAPI_LESSONS,
  ...GRAPHQL_LESSONS,
  ...PG_LESSONS,
  ...ELECTIVE_LESSONS,
  ...MODERN_LESSONS,
  ...REVIEW_LESSONS,
];

/**
 * Subject catalog — primary navigation.
 * Grouped by industry ADLC / roadmap stages (not a flat list).
 * Electives (Backend, MCP, voice, deploy, TypeScript, inference) stay opt-in for the guided path.
 */
export const TRACKS: SubjectMeta[] = [
  { id: "foundations", label: "Foundations", blurb: "Least agency, Anthropic workflows, bare loop, OpenAI runtimes, A2A", color: "var(--c-fd)", pathHint: "Guided days 1–2", resourceHints: ["Anthropic", "workflow", "agent", "Responses", "Agents SDK", "A2A"], group: "foundations" },
  { id: "models", label: "Models landscape", blurb: "Frontier · System One (Jev/Clairic/Clef) · open-weight · portfolios (Dec 2026)", color: "var(--c-models)", pathHint: "After Foundations; optional before Build", resourceHints: ["model", "LLM", "benchmark", "open-weight", "reasoning", "System One", "Jev", "Clairic"], group: "foundations" },
  { id: "adaptation", label: "Adaptation", blurb: "Fine-tune gate, LoRA/QLoRA, distillation economics", color: "var(--c-adapt)", pathHint: "After Foundations + Models; optional before Build", resourceHints: ["LoRA", "fine-tune", "distillation", "PEFT", "Unsloth"], group: "foundations" },
  { id: "langchain", label: "LangChain", blurb: "createAgent, tools, structured output, middleware", color: "var(--c-lc)", pathHint: "Guided days 3–5", resourceHints: ["LangChain", "createAgent", "middleware"], group: "build" },
  { id: "langgraph", label: "LangGraph", blurb: "State, HITL, checkpoints, multi-agent, invoice project", color: "var(--c-lg)", pathHint: "Guided days 6–10", resourceHints: ["LangGraph", "interrupt", "checkpoint"], group: "build" },
  { id: "fastapi", label: "FastAPI", blurb: "Express → FastAPI · Pydantic · Depends · JWT · OpenAPI", color: "var(--c-fastapi)", pathHint: "Elective · coming from MERN / before agents in Python", resourceHints: ["FastAPI", "Pydantic", "OpenAPI", "Depends", "Express"], group: "backend", elective: true },
  { id: "graphql", label: "GraphQL", blurb: "REST → GraphQL · schema · resolvers · DataLoader · Strawberry", color: "var(--c-graphql)", pathHint: "Elective · after REST habits; pairs with FastAPI", resourceHints: ["GraphQL", "DataLoader", "Strawberry", "Apollo", "schema"], group: "backend", elective: true },
  { id: "postgres", label: "Postgres from Mongo", blurb: "Documents→tables · SQL · EXPLAIN · indexes · pgvector", color: "var(--c-pg)", pathHint: "Elective · after MERN / before RAG", resourceHints: ["Postgres", "MongoDB", "pgvector", "EXPLAIN", "SQL"], group: "backend", elective: true },
  { id: "rag", label: "RAG", blurb: "Retrieve, cite, hybrid search, agentic RAG", color: "var(--c-rag)", pathHint: "Guided days 11–13", resourceHints: ["RAG", "retrieval", "Ragas", "LlamaIndex", "LlamaParse"], group: "knowledge" },
  { id: "context", label: "Context engineering", blurb: "Compaction, Mem0/Letta/Graphiti, context rot, token budgets", color: "var(--c-ctx)", pathHint: "Best after LangGraph + Evals (guided day 15)", resourceHints: ["context", "memory", "Mem0", "Letta", "Graphiti", "Anthropic"], group: "knowledge" },
  { id: "evals", label: "Evals & CI", blurb: "Error analysis → taxonomy → trajectory gates · reasoning models", color: "var(--c-ops)", pathHint: "Guided day 14", resourceHints: ["eval", "LangSmith", "Hamel", "DeepEval"], group: "quality" },
  { id: "security", label: "Agentic security", blurb: "OWASP-style injection, allowlists, safety tooling", color: "var(--c-sec)", pathHint: "Guided day 15", resourceHints: ["OWASP", "security", "injection", "Promptfoo"], group: "quality" },
  { id: "deploy", label: "Deploy", blurb: "Checkpoints, CI, authz · OTel · computer use · browser agents", color: "var(--c-deploy)", pathHint: "Elective · after Evals & LangGraph checkpoints", resourceHints: ["Deploy", "LangSmith", "Cloudflare", "Bedrock", "OpenTelemetry", "computer use", "browser-use", "Stagehand", "E2B", "Temporal"], group: "ship", elective: true },
  { id: "inference", label: "Inference & cost", blurb: "Cache, gateways, vLLM/SGLang, P/D disagg, class routing", color: "var(--c-inf)", pathHint: "Elective · after Models; pairs with Deploy", resourceHints: ["vLLM", "prompt cache", "inference", "gateway", "cost", "llm-d", "disaggregation"], group: "ship", elective: true },
  { id: "mcp", label: "MCP", blurb: "Host/client/server · Agent Skills · supply chain", color: "var(--c-mcp)", pathHint: "Elective · after Agentic security", resourceHints: ["MCP", "Model Context", "Skills", "SKILL.md"], group: "interfaces", elective: true },
  { id: "voice", label: "Voice agents", blurb: "Realtime vs chained STT→LLM→TTS", color: "var(--c-voice)", pathHint: "Elective · after Foundations; latency-first", resourceHints: ["voice", "Realtime", "LiveKit"], group: "interfaces", elective: true },
  { id: "typescript", label: "TypeScript AI", blurb: "AI SDK vs LangGraph.js vs Agents JS", color: "var(--c-ts)", pathHint: "Elective · after LangChain/LangGraph path", resourceHints: ["TypeScript", "AI SDK", "LangGraph.js", "Agents JS"], group: "interfaces", elective: true },
  { id: "review", label: "Interview drill", blurb: "Answer aloud in under two minutes", color: "var(--c-rv)", pathHint: "Guided day 16", resourceHints: ["interview"], group: "assessment" },
];

/**
 * Catalog groups — ADLC / roadmap aligned; Foundations now includes models + adaptation;
 * Backend is elective (MERN → FastAPI / GraphQL / Postgres); Ship includes inference & cost.
 */
export const CATALOG_GROUPS: CatalogGroup[] = [
  {
    id: "foundations",
    label: "Foundations",
    blurb: "Agency and loops, plus the Dec 2026 model portfolio and when (not) to fine-tune.",
    color: "var(--c-fd)",
    subjectIds: ["foundations", "models", "adaptation"],
  },
  {
    id: "build",
    label: "Build",
    blurb: "LangChain Academy Build stage — framework harness + LangGraph runtime as one paired track.",
    color: "var(--c-lg)",
    subjectIds: ["langchain", "langgraph"],
  },
  {
    id: "backend",
    label: "Backend from MERN",
    blurb: "Elective bridges if you know Express/Mongo — FastAPI, GraphQL, and Postgres (SQL + tuning + pgvector).",
    color: "var(--c-fastapi)",
    subjectIds: ["fastapi", "graphql", "postgres"],
  },
  {
    id: "knowledge",
    label: "Knowledge & memory",
    blurb: "Retrieval and context budgets — roadmap memory + DL.AI RAG/vector layers. (Postgres lives under Backend.)",
    color: "var(--c-rag)",
    subjectIds: ["rag", "context"],
  },
  {
    id: "quality",
    label: "Test & secure",
    blurb: "ADLC Test + governance — evals/CI gates and OWASP-style agent security.",
    color: "var(--c-sec)",
    subjectIds: ["evals", "security"],
  },
  {
    id: "ship",
    label: "Ship & operate",
    blurb: "Deploy/monitor plus inference engines, prompt caching, and cost routing.",
    color: "var(--c-deploy)",
    subjectIds: ["deploy", "inference"],
  },
  {
    id: "interfaces",
    label: "Interfaces",
    blurb: "How agents connect outward — MCP, voice pipelines, TypeScript surfaces.",
    color: "var(--c-mcp)",
    subjectIds: ["mcp", "voice", "typescript"],
  },
  {
    id: "assessment",
    label: "Assessment",
    blurb: "Prove you can explain the stack aloud — interview drill.",
    color: "var(--c-rv)",
    subjectIds: ["review"],
  },
];

/** Optional 16-day guided path (does not include electives). */
export const SCHEDULE: { day: number; title: string; build: string }[] = [
  { day: 1, title: "Least agency + Anthropic workflow patterns", build: "Defend RAG/chain/agent; name all five workflows" },
  { day: 2, title: "Bare loop + framework/runtime/harness", build: "Run bare loop; explain Academy stack layers" },
  { day: 3, title: "createAgent: models, messages, tools", build: "Add a lookup_subscription tool" },
  { day: 4, title: "Structured output, runtime context", build: "Add needsHuman; try to read another account" },
  { day: 5, title: "Middleware, tests with a fake model", build: "Add modelFallbackMiddleware; test a rejected refund" },
  { day: 6, title: "State, nodes, edges, conditional edges", build: "Duplicate-invoice check in validate" },
  { day: 7, title: "Tools + checkpointers and thread_id", build: "Kill the process while it waits, then resume" },
  { day: 8, title: "interrupt and Command (HITL)", build: "Reviewer corrects the amount, then re-validate" },
  { day: 9, title: "Streaming + path evals", build: "Make post fail once; confirm one ledger row" },
  { day: 10, title: "Subgraphs → multi-agent → capstone → invoice", build: "Compose subgraphs, then supervisor handoffs, then reception capstone, then invoice + Postgres checkpointer" },
  { day: 11, title: "RAG: retrieve, generate, cite", build: "Break groundedness and citations in the gym" },
  { day: 12, title: "Hybrid retrieval & diagnosis", build: "Write 5 eval queries with expected chunk ids" },
  { day: 13, title: "Agentic RAG with caps & refusal", build: "Sketch rewrite → retrieve → grade → answer|refuse" },
  { day: 14, title: "Error analysis → CI trajectory gates", build: "Taxonomy from traces; run ci/eval-gate.mjs" },
  { day: 15, title: "OWASP security + context engineering", build: "Stop injection; feel context rot; set token SLO" },
  { day: 16, title: "Interview drill + push portfolio", build: "Answer the questions aloud; export progress backup" },
];

export const lessonsForDay = (d: number) => LESSONS.filter((l) => l.day === d && l.day > 0);
export const lessonsForTrack = (t: Track) => LESSONS.filter((l) => l.track === t);
export const byId = (id: string) => LESSONS.find((l) => l.id === id);
export const subjectById = (id: string) => TRACKS.find((t) => t.id === id);

export function subjectsInGroup(groupId: CatalogGroup["id"]): SubjectMeta[] {
  const g = CATALOG_GROUPS.find((x) => x.id === groupId);
  if (!g) return [];
  return g.subjectIds.map((id) => subjectById(id)!).filter(Boolean);
}

export function catalogLabelFor(track: Track): string {
  const t = subjectById(track);
  if (!t) return track;
  return CATALOG_GROUPS.find((x) => x.id === t.group)?.label ?? t.label;
}

export function trackForDay(day: number): Track {
  if (day <= 2) return "foundations";
  if (day <= 5) return "langchain";
  if (day <= 10) return "langgraph";
  if (day <= 13) return "rag";
  if (day === 14) return "evals";
  if (day === 15) return "security";
  return "review";
}
