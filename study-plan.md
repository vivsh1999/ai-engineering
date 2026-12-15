# Study plan: AI Engineering

9 December 2026

**Prefer subjects first.** In the hub (`cd app && npm run dev`), Home is a subject catalog — pick Foundations, LangGraph, RAG, Evals, Security, or electives (Backend from MERN: FastAPI / GraphQL / Postgres, MCP, voice, deploy, TypeScript). The **16-day guided path below is optional** if you want a fixed sequence; electives are not on that path.

This markdown file is the printable outline of the guided path; lessons, simulators, labs, and gyms live in the app.

## Optional 16-day guided path

Plan on 1.5 to 2 hours a day if you follow the sequence. Order matches how strong teams hire in 2026: least agency → frameworks → RAG → evals/security → interview.

| Days | Topic | Build | Done when you can |
| --- | --- | --- | --- |
| 1 to 2 | Foundations | Architecture choice + bare tool loop | Refuse an unnecessary agent with numbers |
| 3 to 5 | LangChain | Support ticket triage agent | Explain tools, structured output and middleware |
| 6 to 10 | LangGraph | Invoice approval workflow | Pause for a human, restart the process, resume |
| 11 to 13 | RAG | Cited help-centre assistant | Diagnose retrieval vs generation failures |
| 14 to 15 | Evals · Security · Ops | Frozen CI gate + injection defence | Merge on green; stop OWASP-style attacks |
| 16 | Review | Push portfolio + drill | Answer the questions aloud |

## Days 1 to 2: Foundations

Do these in the hub first (`fd-1`, `fd-2`): least agency with the cost meter, then `examples/python/12_bare_agent_loop.py`. Only then open LangChain.

## Days 3 to 5: LangChain

Use LangChain's `createAgent` when one model needs to pick tools in a loop. The industrial example is support ticket triage for a SaaS product: check billing, propose a refund, draft a reply.

| Day | Learn | Practise on the code below |
| --- | --- | --- |
| 1 | Models, messages, tools, the agent loop | Add a `lookup_subscription` tool |
| 2 | Structured output, runtime context | Add a `needsHuman` field; try to make the model read another account |
| 3 | Middleware, tests with a fake model | Add `modelFallbackMiddleware`; write a test for a rejected refund |

Install with `npm i langchain @langchain/core @langchain/langgraph zod`, plus a provider package such as `@langchain/openai`. The code was tested on `langchain` 1.6.10 with a fake model, so no API calls were made.

`agents/triage.ts`:

```typescript
import { createAgent, tool, humanInTheLoopMiddleware, modelCallLimitMiddleware, piiMiddleware, toolStrategy } from "langchain";
import { MemorySaver } from "@langchain/langgraph";
import * as z from "zod";

// Who is asking comes from YOUR auth layer, never from the model.
const Context = z.object({ accountId: z.string() });

export const refunds: { accountId: string; amountInr: number }[] = [];
const accounts: Record<string, { plan: string; lastChargeInr: number; chargesThisMonth: number }> = {
  acct_42: { plan: "Agency", lastChargeInr: 4999, chargesThisMonth: 2 },
};

const lookupBilling = tool(
  async (_input, runtime) => JSON.stringify(accounts[runtime.context.accountId] ?? { error: "unknown account" }),
  { name: "lookup_billing", description: "Plan and charges for the signed-in account.", schema: z.object({}) },
);

const issueRefund = tool(
  async ({ amountInr }, runtime) => {
    refunds.push({ accountId: runtime.context.accountId, amountInr });
    return `Refund of INR ${amountInr} created`;
  },
  { name: "issue_refund", description: "Refund a duplicate charge.", schema: z.object({ amountInr: z.number().positive().max(10000) }) },
);

export const Triage = z.object({
  category: z.enum(["billing", "bug", "how_to"]),
  priority: z.enum(["low", "normal", "urgent"]),
  reply: z.string().describe("Draft reply to the customer"),
});

export const triageFormat = toolStrategy(Triage);

export const buildAgent = (model: any) =>
  createAgent({
    model,
    tools: [lookupBilling, issueRefund],
    systemPrompt: "You triage support tickets. Check billing before offering a refund.",
    contextSchema: Context,
    responseFormat: triageFormat,
    middleware: [
      piiMiddleware("email", { strategy: "redact" }),           // keep emails out of the prompt
      modelCallLimitMiddleware({ runLimit: 6 }),                // stop runaway loops
      humanInTheLoopMiddleware({ interruptOn: { issue_refund: { allowedDecisions: ["approve", "reject"] } } }),
    ],
    checkpointer: new MemorySaver(),                            // required to pause and resume
  });
```

Call it, then resume after a person approves:

```typescript
// Command comes from "@langchain/langgraph"
const agent = buildAgent("openai:<model name>");
const config = { configurable: { thread_id: "ticket-1" }, context: { accountId: "acct_42" } };
const paused = await agent.invoke(
  { messages: [{ role: "user", content: "Charged twice!" }] }, config);
// paused.__interrupt__ describes the refund awaiting approval
const done = await agent.invoke(
  new Command({ resume: { decisions: [{ type: "approve" }] } }), config);
// done.structuredResponse -> { category, priority, reply }
```

## Days 6 to 10: LangGraph

Use LangGraph when your code, not the model, must control the order of steps. The industrial example is accounts payable: read an invoice, check it against the purchase order, get approval, post it once.

```mermaid
flowchart LR
  E[extract: LLM reads it] --> V[validate: code checks PO] --> D{Needs review?}
  D -- no --> P[post: write once]
  D -- yes --> R[review: pauses for a person]
  R -- approved --> P
  R -- refused --> X[reject]
```

An invoice needs review when validation finds a problem or it is above ₹50,000.

| Day | Learn | Practise on the code below |
| --- | --- | --- |
| 4 | State, nodes, edges, conditional edges | Add a duplicate-invoice check in `validate` |
| 5 | Checkpointers and `thread_id` | Kill the process while it waits, then resume it |
| 6 | `interrupt` and `Command` | Let the reviewer correct the amount, then validate again |
| 7 | Retries, idempotency, streaming | Make `post` fail once; confirm one ledger row |
| 8 | Your own domain | Rebuild a blog pipeline: draft, quality check, revise (max 2), human approval, publish |

Tested on `@langchain/langgraph` 1.7.7 with `@langchain/langgraph-checkpoint-postgres` 1.2.0, a fake model and a real Postgres. Approval worked from a separate process.

`agents/invoice.ts`:

```typescript
import { StateGraph, StateSchema, START, END, interrupt } from "@langchain/langgraph";
import type { BaseCheckpointSaver } from "@langchain/langgraph";
import * as z from "zod";

export const Invoice = z.object({
  vendor: z.string(), number: z.string(), poNumber: z.string(), amountInr: z.number(),
});

const State = new StateSchema({
  text: z.string(),
  invoice: Invoice.optional(),
  problems: z.array(z.string()).default([]),
  approved: z.boolean().optional(),
  status: z.string().optional(),
});

// Stand-ins for your ERP tables.
const purchaseOrders: Record<string, number> = { "PO-7": 120000, "PO-8": 18000 };
export const ledger = new Map<string, number>();

export function buildGraph(model: any, checkpointer: BaseCheckpointSaver) {
  // 1. The LLM only reads the document.
  const extract: typeof State.Node = async (s) => ({
    invoice: await model.withStructuredOutput(Invoice).invoke(`Extract the invoice:\n${s.text}`),
  });

  // 2. Plain code decides whether it is valid. No LLM here.
  const validate: typeof State.Node = (s) => {
    const { poNumber, amountInr } = s.invoice!;
    const po = purchaseOrders[poNumber];
    const problems = po === undefined ? ["unknown PO"] : amountInr > po ? ["amount above PO"] : [];
    return { problems };
  };

  // 3. Pause for a person. This node re-runs from the top on resume,
  //    so keep side effects out of it.
  const review: typeof State.Node = (s) => {
    const answer = interrupt({ invoice: s.invoice, problems: s.problems });
    return { approved: answer.approved === true };
  };

  // 4. The write is idempotent: a retry must not pay twice.
  const post: typeof State.Node = (s) => {
    const key = `${s.invoice!.vendor}:${s.invoice!.number}`;
    if (!ledger.has(key)) ledger.set(key, s.invoice!.amountInr);
    return { status: "posted" };
  };

  const reject: typeof State.Node = () => ({ status: "rejected" });

  return new StateGraph(State)
    .addNode("extract", extract, { retryPolicy: { maxAttempts: 3 } })
    .addNode("validate", validate)
    .addNode("review", review)
    .addNode("post", post)
    .addNode("reject", reject)
    .addEdge(START, "extract")
    .addEdge("extract", "validate")
    .addConditionalEdges("validate",
      (s) => (s.problems.length || s.invoice!.amountInr > 50000 ? "review" : "post"),
      ["review", "post"])
    .addConditionalEdges("review", (s) => (s.approved ? "post" : "reject"), ["post", "reject"])
    .addEdge("post", END)
    .addEdge("reject", END)
    .compile({ checkpointer });
}
```

Run it with a Postgres checkpointer:

```typescript
import { Command } from "@langchain/langgraph";
import { PostgresSaver } from "@langchain/langgraph-checkpoint-postgres";

const saver = PostgresSaver.fromConnString(process.env.DATABASE_URL!);
await saver.setup();                       // creates the checkpoint tables
const graph = buildGraph(model, saver);
const config = { configurable: { thread_id: "inv-1" } };
await graph.invoke({ text: invoiceText }, config);                      // may pause
await graph.invoke(new Command({ resume: { approved: true } }), config); // later
```

In production, replace the in-memory `ledger` with a table that has a unique key on vendor and invoice number.

## LangGraph stages (in this repo)

Days 6 to 10 are covered entirely inside this project. Use the learning app (`app/`) for I-SEE lessons and simulators, or run the paired files below.

| Day | Stage | Python | TypeScript | What to do |
| --- | --- | --- | --- | --- |
| 6 | Basics, reducers, routing | `examples/python/01`–`03` | `agents/stages/01`–`03` | Run all three; compare MemorySaver with the Postgres saver on the invoice graph |
| 7 | Tools + checkpoints | `04`, `05` | `stages/04`, `05` | Stage 4 uses a fake model (no API key). Stage 5: kill mid-booking, resume with the same `thread_id` |
| 8 | Human-in-the-loop | `06` | `stages/06` | Compare with `review` in `agents/invoice.ts`; try resume after a reject |
| 9 | Streaming + evals | `07`, `10` | `stages/07`, `10` | Stream node updates; write no-LLM route tests for `validate` |
| 10 | Subgraphs, multi-agent, capstone | `08`, `09`, `11` | `stages/08`, `09` + invoice project | Finish the invoice workflow, or the home-services reception desk in the app |

Run from the project root:

```bash
uv run --with langgraph --with langchain python examples/python/06_refund_hitl.py
cd agents && node --experimental-strip-types stages/06-refund-hitl.ts
```

Stage 10 is the evals ground: assert routes and tool calls, not reply prose. Treat that as new material for interviews that ask about evaluation.

## Days 11 to 15: RAG + ops

In the hub: RAG failure gym (days 11–13), then eval CI gate + OWASP security gym + memory/cost (days 14–15). Run `node ci/eval-gate.mjs` before you call day 14 done.

## Day 16: Interview drill

Answer aloud in the hub (`review-1`). Export a progress backup when you are done.

## Elective: Backend from MERN (FastAPI, GraphQL, Postgres)

Not on the 16-day path. In the hub, open the **Backend from MERN** catalog group:

- **FastAPI** — Express → Pydantic, Depends, JWT, OpenAPI
- **GraphQL** — REST tradeoffs, resolvers, DataLoader, Strawberry/Apollo
- **Postgres from Mongo** — documents→tables, SQL, then the tuning lab below

### PostgreSQL tuning lab (hub subject)

Tuning is a loop: find the expensive query, read its plan, change one thing, measure again. The industrial example is a multi-tenant SaaS `orders` table with 2 million rows and 200 tenants. Start with hub lessons `pg-1`–`pg-3` if you are coming from Mongo.

| Lesson | Learn | Do |
| --- | --- | --- |
| pg-9 | `EXPLAIN (ANALYZE, BUFFERS)`: scans, sorts, estimated vs actual rows | Load the data, explain all five queries |
| pg-10 | Composite, partial, expression and GIN indexes | Add one index at a time and re-measure |
| pg-11 | Pagination, join strategies, `work_mem`, statistics | Rewrite OFFSET as keyset; join a `tenants` table |
| pg-12 | MVCC, vacuum, bloat, locks, safe migrations | Hold a transaction open in one session and watch another block |
| pg-13 | `pg_stat_statements`, connection pooling, partitioning | Partition `orders` by month and compare plans |
| pg-14 | pgvector HNSW / filtered ANN | Run the pgvector gym; measure recall under filters |

### Load the lab

`pg/setup.sql` (it drops tables named `orders` and `jobs`; use a throwaway database):

```sql
DROP TABLE IF EXISTS orders, jobs;
CREATE TABLE orders (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tenant_id   int         NOT NULL,
  email       text        NOT NULL,
  status      text        NOT NULL,
  total       numeric(10,2) NOT NULL,
  meta        jsonb       NOT NULL,
  created_at  timestamptz NOT NULL
);
SELECT setseed(0.42);
INSERT INTO orders (tenant_id, email, status, total, meta, created_at)
SELECT 1 + (random()*199)::int,
       'User' || g || '@example.com',
       CASE WHEN g % 200 = 0 THEN 'pending' ELSE 'paid' END,
       (random()*5000)::numeric(10,2),
       jsonb_build_object('channel', CASE WHEN g % 500 = 0 THEN 'partner' ELSE 'web' END),
       timestamptz '2026-12-01' - random() * interval '365 days'
FROM generate_series(1, 2000000) g;
VACUUM ANALYZE orders;
```

### Five slow queries

`pg/q.sql`:

```sql
SET max_parallel_workers_per_gather = 0;
\echo Q1
EXPLAIN (ANALYZE, BUFFERS) SELECT id,total,created_at FROM orders WHERE tenant_id = 42 ORDER BY created_at DESC LIMIT 20;
\echo Q2
EXPLAIN (ANALYZE, BUFFERS) SELECT id FROM orders WHERE status = 'pending' ORDER BY created_at LIMIT 100;
\echo Q3
EXPLAIN (ANALYZE, BUFFERS) SELECT id FROM orders WHERE lower(email) = 'user1234567@example.com';
\echo Q4
EXPLAIN (ANALYZE, BUFFERS) SELECT id,total FROM orders WHERE tenant_id = 42 ORDER BY created_at DESC, id DESC OFFSET 8000 LIMIT 20;
\echo Q5
EXPLAIN (ANALYZE, BUFFERS) SELECT count(*) FROM orders WHERE meta @> '{"channel":"partner"}';
```

### Fixes and measured results

| Query | Fix | Before (ms) | After (ms) |
| --- | --- | --- | --- |
| Q1 | Composite index: filter column, then sort columns | 83 | 0.06 |
| Q2 | Partial index on the 0.5% that are pending | 93 | 0.16 |
| Q3 | Expression index on `lower(email)` | 428 | 0.02 |
| Q4 | Keyset pagination, using the Q1 index | 15 with OFFSET | 0.13 |
| Q5 | GIN index with `jsonb_path_ops` | 284 | 5.1 |

Measured once each on a local PostgreSQL 16 after a warm-up run; expect your numbers to differ.

`pg/idx.sql`:

```sql
CREATE INDEX CONCURRENTLY orders_tenant_created ON orders (tenant_id, created_at DESC, id DESC);
CREATE INDEX CONCURRENTLY orders_pending ON orders (created_at) WHERE status = 'pending';
CREATE INDEX CONCURRENTLY orders_email_lower ON orders (lower(email));
CREATE INDEX CONCURRENTLY orders_meta ON orders USING gin (meta jsonb_path_ops);
ANALYZE orders;
```

Q4 rewritten, passing the last row of the previous page:

```sql
SELECT id,total FROM orders
WHERE tenant_id = 42 AND (created_at, id) < ($1, $2)
ORDER BY created_at DESC, id DESC LIMIT 20;
```

Indexes cost write speed and disk. In this lab the Q1 and Q3 indexes take 77 MB each against a 208 MB table.

### Production habits

Workers can share a job table without blocking each other:

```sql
UPDATE jobs SET locked_at = now()
WHERE id IN (SELECT id FROM jobs
             WHERE locked_at IS NULL AND done_at IS NULL
             ORDER BY id FOR UPDATE SKIP LOCKED LIMIT 10)
RETURNING id;
```

- Set `lock_timeout` before `ALTER TABLE`, so a migration fails fast instead of queueing all traffic behind it.
- `CREATE INDEX CONCURRENTLY` cannot run inside a transaction; check what your migration tool does.
- Find expensive queries with `pg_stat_statements`, sorted by `total_exec_time`. It must be in `shared_preload_libraries`.
- Find blockers with `pg_blocking_pids(pid)` on `pg_stat_activity`.
- [PostgreSQL 19](https://postgresql.org/about/news/postgresql-19-released-3449), released November 2026, adds `REPACK (CONCURRENTLY)` for bloat and `pg_plan_advice` for plan stability.

## Day 14: interview check and applications

Answer each aloud in under two minutes, using your own lab runs.

- [ ] When would you use `createAgent`, and when a hand-built graph?
- [ ] How do you stop an agent reading another tenant's data?
- [ ] A tool call charges money. How do you make a retry safe?
- [ ] What is saved at a checkpoint, and what re-runs after an interrupt?
- [ ] A query was fast last week and is slow today. What do you check first?
- [ ] Why might Postgres ignore an index?
- [ ] Why does a long-running transaction cause bloat?
- [ ] How would you add an index or column to a busy table?

**InterviewSparrow:** apply after day 8, with both projects on GitHub. The [posting](https://interviewsparrow.ai/careers/staff-software-engineer) asks for LangChain or LangGraph shipped to real users, so call these practice projects and describe your direct LLM API work as the production experience.

**Enveritas:** before day 9, confirm the role is open and that you can meet its 7+ years and 10am to 2pm ET hours. The lab is a start on advanced PostgreSQL, not proof of it; bring a real tuning case from your own work if you have one.
