# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary users are developers and engineers learning production AI engineering — agents, RAG, evals, security, MCP, voice, deploy, and related topics — who want deliberate practice without leaving the hub and without needing an API key.

Secondary audience: people preparing for AI-engineering interviews who follow the optional 16-day guided path.

## Product Purpose

AI Engineering (live at https://learn.vivsh.com) is an all-in-one learning hub: pick a subject or follow the guided path, then complete lessons and no-key gyms in-app. Success means a learner can choose the right architecture (RAG vs chain vs agent), ship working patterns, and pass the project’s verification gates.

## Positioning

Practice-first hub built from a must-check library (Anthropic workflows/context, Hamel/Shreya error analysis, LangChain Academy ADLC, OWASP Agentic Top 10) and turned into runnable deliberate-practice gyms that work with **no API key** — not a blog, course dump, or docs-only site.

## Operating Context

- Home is a subject catalog; each subject has an in-app guide, lessons, and gyms
- Optional 16-day guided path under Guided path (`#/path`)
- Electives (Backend from MERN / FastAPI / GraphQL / Postgres, MCP, voice, deploy, TypeScript AI) are opt-in
- Outside links and `RESOURCES.md` are optional further reading
- Local app: `cd app && npm run dev` → http://localhost:5178
- Mandatory gates: `node ci/verify-gates.mjs`

## Capabilities and Constraints

- Interactive React + Vite hub in `app/`
- Companion TS examples in `agents/`, Python twins in `examples/python/`, Postgres lab in `pg/`, eval gate in `ci/`
- Pedagogy rules: every lesson needs objective, explanation, concrete example, and practice/check; prefer no-key sims/widgets/code over quiz-only
- Verification gates must stay green after substantive changes
- Open / undecided for Impeccable: preferred visual world / redesign vs refine-only for the hub UI — confirm before a redesign

## Brand Commitments

- Product name: **AI Engineering**
- Live domain: learn.vivsh.com
- Voice: direct, technical, practice-oriented; avoid marketing fluff

## Evidence on Hand

- Live site: https://learn.vivsh.com
- README.md, PEDAGOGY-RULES.md, VERIFICATION-RULES.md, RESOURCES.md, study-plan.md
- Existing UI implementation in `app/` (incumbent visual system)

## Product Principles

1. No-key first: learning path must work without API keys
2. Deliberate practice over passive reading
3. Concrete before abstract; worked example before exercise
4. Verification is part of the craft — gates are mandatory
