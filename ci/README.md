# Eval-gated CI

Signature of this hub: **prompt / graph / tool changes keep a frozen suite green.**

Full verification policy: [../VERIFICATION-RULES.md](../VERIFICATION-RULES.md). Pedagogy: [../PEDAGOGY-RULES.md](../PEDAGOGY-RULES.md).

## All real gates (preferred)

```bash
node ci/verify-gates.mjs
```

Runs, in order, until failure:

1. `cd app && npm run build`
2. `cd app && npm run check`
3. `node ci/eval-gate.mjs` (frozen trajectories + engine tests)

GitHub Actions (`.github/workflows/agent-eval.yml`) calls this script. Optional git hook: `ci/pre-commit-verify-gates.sh`.

## Eval gate only (no API key)

```bash
node ci/eval-gate.mjs
```

Runs:

1. LangGraph trajectory unit tests (`agents/stages/10-triage-tests.ts`)
2. Teaching-engine semantics (`app` `npm test`)

## GitHub Actions

[`.github/workflows/agent-eval.yml`](../.github/workflows/agent-eval.yml) fails the PR when any of the three real gates is red.

## Rules

- Do **not** delete failing cases to go green — fix the agent or change the suite in a reviewed PR that explains the product change.
- Prefer trajectory asserts (routes, tools, interrupts) over final-text vibes.
- Add LLM-as-judge only after calibration; never as the sole flaky gate.
