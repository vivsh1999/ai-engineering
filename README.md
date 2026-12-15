# AI Engineering

**Live:** https://learn.vivsh.com

All-in-one hub to learn **production** AI engineering: pick a subject (agents, RAG, evals, security, Backend from MERN, MCP, voice, deploy, TypeScript) or follow an optional 16-day guided path.

Built from the must-check library (Anthropic workflows/context, Hamel/Shreya error analysis, LangChain Academy ADLC, OWASP Agentic Top 10) and turned into deliberate-practice gyms — always runnable with **no API key**.

## Start here

```bash
cd app && npm install
npm run dev          # http://localhost:5178
```

Home is a **subject catalog**. Each subject has an **in-app guide** plus lessons and gyms you can finish without leaving the hub. The 16-day schedule lives under **Guided path** (`#/path`) if you want a sequence. Electives (Backend from MERN, MCP, voice, deploy, TypeScript AI) are opt-in.

Outside links and the resource library ([`RESOURCES.md`](RESOURCES.md)) — including tagged developer blogs — are optional further reading, not required to learn.

## Subjects

| Subject | You leave able to |
| --- | --- |
| Foundations | Choose RAG vs chain vs agent; sketch a bare tool loop |
| LangChain | Ship `createAgent` with context, middleware, fake-model tests |
| LangGraph | HITL, checkpoints, streaming, multi-agent, invoice project |
| RAG | Cite answers; diagnose retrieval vs generation; bound agentic RAG |
| Evals & CI | Error analysis → taxonomy → trajectory gates |
| Agentic security | Stop OWASP-style injection and memory poison |
| Context engineering | Compaction, stores, context rot, token budgets |
| FastAPI *(elective)* | Express → FastAPI, Pydantic, Depends, JWT, OpenAPI |
| GraphQL *(elective)* | REST → GraphQL, resolvers, DataLoader, Strawberry/Apollo |
| Postgres from Mongo *(elective)* | Documents→SQL, EXPLAIN, indexes, pgvector |
| MCP *(elective)* | Host/client/server mental model + tool allowlists |
| Voice agents *(elective)* | Choose realtime vs chained STT→LLM→TTS |
| Deploy *(elective)* | ADLC-style runtime checklist |
| TypeScript AI *(elective)* | Orient AI SDK / Agents JS / LangGraph.js |

## Optional 16-day guided path

Foundations → Build → RAG/evals/security → interview drill. Open it from Home or `#/path`. Backend (FastAPI, GraphQL, Postgres) and other electives stay off this path on purpose.

## How to learn

1. Pick a subject on Home (or open Guided path / Continue).
2. Break the gym one toggle at a time.
3. Run the Code tab files from this project.
4. Quiz → practice → mark done. For evals, run `node ci/eval-gate.mjs`.

## What’s in this folder

- `app/` — interactive hub (start here)
- `study-plan.md` — printable outline of the same path
- `agents/` — TypeScript examples (`stages/`, triage, invoice)
- `examples/python/` — Python twins + bare loop (`12_bare_agent_loop.py`)
- `pg/` — PostgreSQL tuning lab
- `ci/` — frozen eval gate + GitHub Action template

## Checks

**Mandatory gates** (see [VERIFICATION-RULES.md](VERIFICATION-RULES.md)):

```bash
node ci/verify-gates.mjs   # app build + app check + ci/eval-gate.mjs
```

Do not treat strip-types import/count scripts as gates. Pedagogy standards for lessons, guides, and case studies: [PEDAGOGY-RULES.md](PEDAGOGY-RULES.md).

Optional extras:

```bash
cd app && npm test
python examples/python/12_bare_agent_loop.py
```


## Run examples

```bash
uv run --with langgraph --with langchain python examples/python/06_refund_hitl.py
cd agents && npm install
node --experimental-strip-types stages/06-refund-hitl.ts
node --experimental-strip-types --test stages/10-triage-tests.ts
```

Invoice Postgres tests: see `agents/invoice.test.ts` (DB `study`, default port 5433).

## PostgreSQL lab

`pg/setup.sql` drops `orders` and `jobs` — use a throwaway database. Plans in the app were captured on PostgreSQL 15.15.

## Deploy

The hub is a static Vite build served by Cloudflare Workers at **https://learn.vivsh.com**. Every push to `main` redeploys it via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) (needs repo secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`). To deploy by hand:

```bash
cd app && npm install && npm run build && cd ..
npx wrangler deploy
```

## License

[MIT](LICENSE)
