# Verification rules (mandatory)

No change to this hub is **done** until all three real gates exit **0**. Prefer running them via the single entrypoint:

```bash
node ci/verify-gates.mjs
```

## The three real gates

| # | Gate | How | Must |
| --- | --- | --- | --- |
| 1 | **Build** | `cd app && npm run build` | Exit 0 |
| 2 | **Check** | `cd app && npm run check` | Exit 0 (smoke bundle + run) |
| 3 | **Eval gate** | `node ci/eval-gate.mjs` | Exit 0 (frozen trajectories + engine tests) |

`ci/verify-gates.mjs` runs exactly these three, in order, and fails fast on the first non-zero exit.

## What does **not** count as a gate

- **Do not** treat a `node --experimental-strip-types` import / lesson-count / inventory script as a verification gate.
- Those scripts fail on **extensionless TypeScript imports** (`ERR_MODULE_NOT_FOUND`) even when the app, smoke check, and eval suite are healthy.
- Optional helpers (URL health, pedagogy inventory parsers) may inform work; they **never** replace or block the three real gates.

## When to run

- Before calling any content or code change **done**
- Before opening or updating a PR
- After fixing a red gate (re-run the full trio, not only the failed step)
- CI (`.github/workflows/agent-eval.yml`) must run `node ci/verify-gates.mjs`

## Local git pre-commit (optional)

This tree may not have `.git` yet. When git is initialized:

```bash
cp ci/pre-commit-verify-gates.sh .git/hooks/pre-commit
chmod +x .git/hooks/pre-commit
```

The hook runs `node ci/verify-gates.mjs` and blocks the commit on failure.

## Agent / human checklist

1. Make the change.
2. Run `node ci/verify-gates.mjs` from the repo root.
3. Only then mark the task complete or push.

See also: [PEDAGOGY-RULES.md](PEDAGOGY-RULES.md), [ci/README.md](ci/README.md).
