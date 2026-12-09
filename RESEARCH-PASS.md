# Research pass — world-class hub audit (9 Dec 2026)

## Scale

| Bucket | Count |
| --- | --- |
| Existing library URLs re-checked / catalogued | 173→191 after first pass |
| Follow-up canonical adds (Rule of Two, Context Rot, Streamable HTTP, …) | +14 (Blo-194…Pro-207) |
| Distinct new URLs from web search + fetches this effort | ~90+ |
| Official docs / cheat sheets fetched end-to-end | 15+ |
| **Total distinct links researched this effort** | **230+** |
| Final library size | **205** (Pro-081 / Fra-138 demoted for discoverability; not deleted) |

Method: multi-query web research per subject (beginner→advanced), full-page fetches of canonical essays/docs, HTTP status sampling of the existing library, cross-check against FDE/Sefism roadmaps and OWASP MCP guidance; follow-up fold-in from research map gaps.

## Link health (sample)

- LangChain Academy URLs often return **403** to automated clients (bot wall) — still treated as canonical courses, not removed.
- Stanford Online agent pages similarly **403** from bots — kept as paid/university pointers.
- DeepLearning.AI, HF courses, Claude Academy, most docs.langchain.com, MCP cheat sheet, LiveKit, Vercel blogs: **200**.

## Per-subject changes

| Subject | Guide updates | Resources added / promoted |
| --- | --- | --- |
| foundations | Beginner tokens/messages/tools; **least agency**; cost/latency | Chip pitfalls; least-agency essay; OpenAI Agents SDK; Writing tools (tagged) |
| langchain | (prior + tenant bind) | Writing tools for agents (subject-tagged) |
| langgraph | Checkpointer vs store; durable Postgres; idempotency; streaming reconnect | Persistence doc (tagged); checkpointers/interrupts; Sekin prod |
| rag | Hybrid→RRF→rerank→cite/abstain; eval slices | RAG Done Right 2026; AIES citation eval; hybrid search promoted A |
| evals | Harness + trajectory; **CI vs production sampling loop** | Anthropic demystifying agent evals; Hamel CI vs monitoring |
| security | Lethal trifecta + **Rule of Two**; assume compromise | Meta Rule of Two (S); least-agency; Willison MCP injection |
| context | Named failure modes; **context rot** named | Chroma Context Rot; Manus CE lessons; Breunig |
| postgres | (vector recall / iterative scans) | (prior pgvector blogs retained) |
| mcp | Tool poisoning; **Streamable HTTP** vs deprecated SSE; OAuth audience | Streamable HTTP; MCP auth; OWASP MCP CS; Willison |
| voice | Cascade as common production default | LiveKit latency; pipeline types |
| deploy | OTel-portable observe loop | Langfuse/LangSmith OTel; Sekin LangGraph prod |
| typescript | ToolLoopAgent, stopWhen, Output.object | AI SDK building agents; Agents SDK pointer |

## Dropped / demoted (not deleted)

Nothing hard-deleted (library remains a depth layer). Demotions:

- **bRAG-langchain** — marked superseded for most learners vs cookbooks + hybrid/rerank practice.
- **Awesome-RAG papers** — bibliography only (maint. lag).
- **Pro-081** Writing tools — demoted to B; **Pro-207** is the tagged canonical entry (same essay).
- **Fra-138** LangGraph checkpointing — demoted to B; **Fra-204** carries checkpointer-vs-store framing + subjects.
- **Hybrid search turion** — **promoted** A + tagged blog (still strong).

## Beginner → advanced coverage

See in-app **Resources → Coverage map** (`app/src/content/coverage.ts`) and subject In-app guides. Status: all core tracks **strong**; voice **good** (cascade + latency covered; realtime edge cases remain elective depth).
