# Pedagogy rules (mandatory for learning content)

Standards for every **subject**, **module/lesson**, **guide**, and **case study** in the AI Engineering hub. Do not ship content that violates these. Restructuring needs explicit approval when it reorders subjects or lessons at scale; small lesson fixes that restore these standards are in scope.

## Lesson shape (every lesson)

Each lesson must include all four:

1. **Learning objective(s)** — concrete `goals` the learner can demonstrate
2. **Explanation** — `intro` (and pitfalls) that teach the concept, not just name it
3. **Concrete example** — scenario + worked example via `sim` / `widget` / `code` / Mermaid in guide or case
4. **Practice or check** — at least one of: `quiz`, `practice`, interactive gym, or interview drill points

Prefer the I-SEE flow already used in the app: Concept → Simulate/Lab/Code → Check → Practice → Interview → Further.

## Sequence

- **Prerequisites before advanced** — e.g. bare tool loop and workflows before graphs; error analysis before CI eval gates; retrieval before agentic RAG.
- **Concrete before abstract** — worked gym or code before taxonomy-only prose.
- **Worked examples before open exercises** — sim/code first, then `practice` / stretch.
- **No jumps ahead** — a lesson must not assume later-day graphs, evals, or ops concepts without an earlier lesson covering them.
- **No empty repetition** — a later lesson may spiral (same idea, higher stakes) only if it adds a new skill, constraint, or failure mode.

## Subject page order

On each subject page, keep:

1. **Guide** (orients; maps to upcoming lessons)
2. **Lessons** (in pedagogical order — not accidental `id` sort)
3. **Case studies** (industry examples that **reference** skills from the lessons above)
4. **Dive deeper** / resources

Guides and case studies must **connect logically** to the lessons before them (shared vocabulary, same failure modes, explicit “you practiced X in lesson Y”).

## Hands-on bar

- Prefer a no-API-key **sim**, **widget**, or runnable **code** tab on every lesson.
- Flag and fix lessons that are explanation + quiz only when a peer subject already has gyms for the same difficulty (especially Models landscape, Adaptation / LoRA / distillation, Inference & cost).
- Interview drill questions must point at real lesson ids that still exist.

## Content inventory / quiz tooling

- Quiz items often use **multi-line** `{` + newline + `q:` shapes in TS sources.
- Any inventory, coverage, or audit script that counts quizzes **must** parse multi-line `q:` (and `goals`, `practice`) correctly — do not treat “0 quiz” as truth if the object uses that format.
- Do **not** use strip-types import scripts as quality gates (see [VERIFICATION-RULES.md](VERIFICATION-RULES.md)).

## Known flow risks to watch (from hub audit)

When editing, re-check these:

| Area | Watch for |
| --- | --- |
| Evals & CI | Error analysis (`ops-ea`) before CI gates (`ops-1`) in UI order |
| LangGraph day 9–10 | Streaming → evals; subgraphs → multi-agent → capstone → project |
| Modern subjects | Models / Adaptation / Inference need hands-on or explicit lab stubs |
| Postgres | General tuning before AI/vector-specific claims; don’t orphan RAG ↔ Postgres |
| Global Next/Prev | Avoid cross-subject “Continue” that skips prerequisites |
| Case studies | Must not introduce unrehearsed tooling as if it were taught |

## Done means verified

Pedagogy edits still require the three real gates in [VERIFICATION-RULES.md](VERIFICATION-RULES.md) (`node ci/verify-gates.mjs`).
