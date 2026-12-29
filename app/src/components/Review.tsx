import { useEffect, useState } from "react";
import { exportProgress, importProgress, useProgress } from "../store";

const QUESTIONS: { q: string; lesson: string; points: string[] }[] = [
  { q: "When would you refuse to build an agent?", lesson: "fd-1", points: ["Least agency: RAG or chain first", "Knowledge lookup with stable corpus → RAG", "Fixed pipeline → chain/graph without tool loops", "Agents add cost, injection surface, eval burden"] },
  { q: "Explain an agent without naming a framework.", lesson: "fd-2", points: ["messages + tool schemas → model", "Execute tool_calls, append ToolMessages, loop", "Stop on plain/structured answer", "max_steps, auth-scoped tools, HITL"] },
  { q: "When would you use createAgent, and when a hand-built graph?", lesson: "lc-1", points: ["Model decides order → createAgent", "Business process decides order or needs gates → graph", "Both are LangGraph underneath; you can move between them", "Example: triage agent vs invoice approval"] },
  { q: "How do you stop an agent reading another tenant's data?", lesson: "lc-2", points: ["Tenant id from auth, passed via runtime context", "Tool schemas never accept the id", "Enforce again in the data layer (RLS / tenant filter)", "HITL on irreversible tools"] },
  { q: "What is saved at a checkpoint, and what re-runs after an interrupt?", lesson: "lg-5", points: ["State channels + next tasks + metadata, per thread, every step", "Paused node re-runs from its first line", "interrupt() returns the resume value", "So: no side effects before interrupt()"] },
  { q: "How do you evaluate a RAG system?", lesson: "rag-1", points: ["Split retrieval vs generation", "Recall@k / gold chunks for retrieval", "Groundedness + citations for generation", "Frozen eval set in CI"] },
  { q: "How do you start evals on a new AI product?", lesson: "ops-ea", points: ["Error analysis before infrastructure", "Sample 20–50 traces; journal first failures", "Cluster taxonomy; binary pass/fail", "Automate only top recurring modes"] },
  { q: "How do you know your agent still works after a prompt change?", lesson: "ops-1", points: ["Frozen offline suite in CI", "Trajectory asserts for routes/tools/interrupts", "Don't merge red; don't delete failing cases", "Promote prod failures into the suite"] },
  { q: "What’s the difference between a workflow and an agent?", lesson: "fd-workflows", points: ["Workflow: code owns control flow", "Agent: model chooses tools in a loop", "Five Anthropic patterns before agents", "Gates, budgets, evals either way"] },
  { q: "How do you harden a tool-calling agent?", lesson: "ops-2", points: ["Authz from app not model", "Tool allowlists + HITL", "Instruction hierarchy vs retrieved text", "Memory write gates; OWASP agentic risks"] },
  { q: "A query was fast last week and is slow today. What do you check first?", lesson: "pg-9", points: ["Current plan with EXPLAIN (ANALYZE, BUFFERS)", "Estimates vs actuals → stale stats → ANALYZE", "Parameter skew, bloat, invalid index", "Is it slow or waiting? pg_stat_activity wait events"] },
  { q: "Why might Postgres ignore an index?", lesson: "pg-10", points: ["Seq scan genuinely cheaper (non-selective)", "Stale stats", "Function on the column / type cast", "Leading composite column not constrained"] },
  { q: "Why does a long-running transaction cause bloat?", lesson: "pg-12", points: ["MVCC leaves dead row versions", "VACUUM can't remove what an open snapshot may see", "Idle-in-transaction pins the horizon", "Find via xact_start; idle_in_transaction_session_timeout"] },
  { q: "How would you add an index or column to a busy table?", lesson: "pg-12", points: ["CREATE INDEX CONCURRENTLY, outside a transaction", "SET lock_timeout, retry with backoff", "Backfill in batches", "NOT NULL via CHECK … NOT VALID, then VALIDATE"] },
  { q: "How do you choose models in 2026?", lesson: "models-1", points: ["Portfolio: small / mid / frontier", "Shortlist then frozen evals — not Arena alone", "Reasoning effort is a cost/latency knob", "Open-weights for residency or unit economics"] },
  { q: "When do you fine-tune or LoRA?", lesson: "adapt-1", points: ["After prompts, schema, tools, RAG fail the suite", "LoRA = low-rank adapters, not full retrain", "Distill for quality + $/token", "Never fine-tune to paper over security/RAG bugs"] },
  { q: "How do you control LLM cost in production?", lesson: "inf-1", points: ["Stable prefixes for prompt cache", "Cheap→expensive routing", "Cap effort and tool steps", "Structured outputs; vLLM/SGLang when self-hosting"] },
  { q: "What is context rot, and how do you fight it?", lesson: "ops-3", points: ["Long low-signal context degrades answers", "Compact / summarise; external store", "Write gates on memory", "Token SLO per turn"] },
  { q: "Explain MCP host, client, and server in one minute.", lesson: "mcp-1", points: ["Host owns policy and UX", "Client speaks the protocol", "Server exposes tools/resources", "Allowlist tools; treat servers as untrusted"] },
  { q: "Realtime voice vs chained STT→LLM→TTS — when each?", lesson: "voice-1", points: ["Realtime for barge-in / low latency", "Cascade often wins production control", "Measure stage latency", "Tools while speaking need careful UX"] },
  { q: "What must be true before you ship an agent?", lesson: "deploy-1", points: ["Durable checkpointer / thread ids", "Frozen eval gate in CI", "Authz from app context", "HITL on irreversible tools"] },
  { q: "Which TypeScript surface for streaming UI vs durable HITL?", lesson: "ts-1", points: ["AI SDK for React/Next streaming", "LangGraph.js for checkpoints/interrupts", "Agents JS for light tool loops", "Pick by job, not fashion"] },
  { q: "Where do you put side effects relative to interrupt()?", lesson: "lg-6", points: ["No side effects before interrupt()", "Paused node re-runs from the start", "Resume value comes back from interrupt()", "Checkpointer required"] },
  { q: "How do you stop a supervisor multi-agent from looping forever?", lesson: "lg-9", points: ["Explicit stop when specialist already answered", "Command(goto, update) for handoffs", "Recursion limit is a safety net, not the stop", "Compare handoffs vs tool-calling subagents"] },
  { q: "How do you diagnose hybrid retrieval failures?", lesson: "rag-2", points: ["Split lexical vs dense failures", "Gold chunk ids per query", "Rerank after fuse", "Frozen eval queries across slices"] },
  { q: "When do you pick LlamaIndex vs LangChain/LangGraph?", lesson: "rag-li", points: ["LlamaIndex: Document/Node/Index/QueryEngine + LlamaParse", "Hard problem is ingestion/retrieval quality → LlamaIndex", "Hard problem is tool loops, checkpoints, HITL → LangGraph", "Don’t add Workflows/agents until hybrid retrieval is healthy"] },
  { q: "How do you run tenant-scoped semantic search in Postgres?", lesson: "pg-14", points: ["pgvector + prefer HNSW", "Filtered ANN needs iterative scans", "Freeze recall@k", "Re-measure when changing ef_search"] },
  { q: "What are System One models (Jev / Clairic / Clef)?", lesson: "models-2", points: ["No free-text generation — typed schema in, typed answers out", "Clairic extracts fields with confidence/p_null", "Jev/Clef decide Choice/Score/Noul with probabilities", "Pipeline: extract → decide → LLM for words; HITL on low confidence"] },
  { q: "How do Agent Skills relate to MCP?", lesson: "mcp-2", points: ["Skills = procedures (SKILL.md); MCP tools = capabilities", "Progressive list→get loading", "MCP Skills extension can serve versioned skill:// resources", "Verify digests; treat skill text as untrusted"] },
  { q: "MCP vs A2A — when each?", lesson: "fd-a2a", points: ["MCP: agents ↔ tools/data (vertical)", "A2A: peer agents with Agent Cards + tasks (horizontal)", "Don’t fake peers as MCP tools", "Authenticate/allowlist Agent Cards"] },
  { q: "When do you disaggregate prefill from decode?", lesson: "inf-2", points: ["Long prefills contend with interactive decode on one pool", "llm-d-style P/D pools + KV transfer", "Route by request class (main/subagent/compact)", "Measure task success + latency, not only tok/s"] },
  { q: "When does agentic RAG beat a single retrieve-and-answer pass, and how do you bound it?", lesson: "rag-3", points: ["Overkill for a stable FAQ with strong hybrid hits", "Loop only when the grader says evidence is weak", "Cap rewrite and retrieve rounds", "Refuse or ask a clarifying question when grading stays low"] },
  { q: "How do you test a LangChain agent without calling a real model?", lesson: "lc-3", points: ["fakeModel returns scripted tool calls", "Assert side effects (rows written, tools called), not reply text", "Middleware: PII redaction, call limits, HITL, fallback", "HITL needs a checkpointer to save the paused run"] },
  { q: "What does a LangGraph node return, and why can a graph stop silently?", lesson: "lg-1", points: ["Nodes return partial updates, not the whole state", "Compile before invoke", "A node with no outgoing edge ends the run", "Read state after each step to debug"] },
  { q: "Overwrite or append: how do you choose a reducer per state key?", lesson: "lg-2", points: ["Lists need an append reducer or each write replaces the last", "add_messages merges by message id", "Parallel writes to a key with no reducer raise InvalidUpdateError", "Status-like keys stay overwrite"] },
  { q: "How do you branch a graph safely?", lesson: "lg-3", points: ["add_conditional_edges with an explicit path map", "Every label the router can return must be mapped, or it raises", "Every branch needs a path to END", "Don't mix add_edge and conditional edges from one node"] },
  { q: "How does the tool-calling loop work in LangGraph?", lesson: "lg-4", points: ["llm → tools (conditional) → llm loop", "tools_condition returns END when there are no tool calls", "A missing tools → llm edge ends the run after the tool", "Assert call order in a test; enforce in code if it matters"] },
  { q: "Which streaming mode do you pick for a UI?", lesson: "lg-7", points: ["messages for token-by-token chat", "updates for per-node changes such as a live board", "values for full state snapshots", "debug for retries and errors; subgraphs=True for nested events"] },
  { q: "When and how do you compose subgraphs?", lesson: "lg-8", points: ["Use a subgraph for a self-contained process another team owns or reuses", "A different schema needs a wrapper node that maps fields", "subgraphs=True to stream child events", "Don't add a schema-mismatched graph as a plain node"] },
  { q: "How do you test and debug a LangGraph?", lesson: "lg-10", points: ["Fresh graph per test so checkpoints don't leak", "Assert routing or queue, not just the final prose", "A trajectory evaluator checks the node or tool sequence", "Time travel from a checkpoint to replay a bad run"] },
  { q: "Walk through a multi-step agent capstone: what protects each rule?", lesson: "lg-11", points: ["Interrupt before the booking tool plus a checkpointer: no booking before approval", "Emergencies route to dispatch, never to routine slots", "Stable thread id per customer (phone number or conversation id)", "Count tool rounds in state and stop past a limit"] },
  { q: "Design an invoice approval workflow with an LLM in it.", lesson: "lg-invoice", points: ["Validity is code: deterministic, testable, auditable", "Interrupt for approval; resume the same thread from PostgresSaver", "Unique key on the ledger so retries write one row", "Side effects only after approval, never before"] },
  { q: "Why is keyset pagination faster than OFFSET, and what can go wrong?", lesson: "pg-11", points: ["OFFSET reads and discards the skipped rows", "Keyset seeks from the last seen key through an index", "Add a unique tiebreaker to the sort key", "work_mem is per operation, per connection: don't raise it globally"] },
  { q: "How do you find your most expensive queries and scale connections?", lesson: "pg-13", points: ["pg_stat_statements ranked by total time, not the slowest single call", "Pooling (PgBouncer transaction mode) shares a few server connections", "Partition by the key and confirm pruning in EXPLAIN", "Filters must hit the raw partition key, not a wrapped function"] },
  { q: "Explain a finished agent project in two minutes using the four-part structure.", lesson: "review-1", points: ["Decision and the constraint that forced it", "The mechanism that makes it safe or correct", "A number or failing case from your own runs", "The limit: what you would monitor or change next"] },
  { q: "OpenAI Responses vs Agents SDK vs Agents API — when each?", lesson: "fd-runtime", points: ["Responses: you own the loop", "Agents SDK: app-owned handoffs/guardrails/sessions", "Agents API: managed coding harness + sandboxes", "Never say “Agents” without naming the surface"] },
  { q: "How do you automate a legacy vendor portal safely?", lesson: "cu-2", points: ["Hybrid: Playwright for stable steps", "Stagehand/browser-use for ambiguous UI", "Sandbox + step budgets; page text untrusted", "HITL on destructive clicks"] },
  { q: "Mem0 vs Letta vs Graphiti — how do you choose?", lesson: "ops-4", points: ["Mem0-style for simple extracted facts", "Letta-style editable blocks for long-lived agents", "Graphiti for temporal supersession + provenance", "Benchmark vs full-context / turn search on your traces"] },
];

/** Total interview-drill prompts — used by progress meters. */
export const DRILL_TOTAL = QUESTIONS.length;

export function Review({ go }: { go: (id: string) => void }) {
  const { progress, update } = useProgress();
  const [active, setActive] = useState<number | null>(null);
  const [secs, setSecs] = useState(120);
  const [running, setRunning] = useState(false);
  const [reveal, setReveal] = useState(false);
  const [io, setIo] = useState("");

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSecs((s) => {
      if (s <= 1) { setRunning(false); setReveal(true); return 0; }
      return s - 1;
    }), 1000);
    return () => clearInterval(t);
  }, [running]);

  const open = (i: number) => { setActive(i); setSecs(120); setRunning(false); setReveal(false); };
  const rate = (i: number, rating: "nailed" | "shaky" | "missed") => update((p) => ({ ...p, drill: { ...p.drill, [i]: { ...p.drill[i], rating } } }));
  const note = (i: number, notes: string) => update((p) => ({ ...p, drill: { ...p.drill, [i]: { ...p.drill[i], notes } } }));

  return (
    <div className="review">
      <header className="lesson-head" style={{ ["--track" as any]: "var(--c-rv)" }}>
        <div className="crumbs"><span className="track-dot" /> Assessment · Interview drill</div>
        <h1>Interview drill</h1>
        <p className="scenario"><span>How</span>Pick a question, start the timer, answer out loud using your own lab runs, then compare with the outline and rate yourself honestly. Aim for under two minutes.</p>
        <div className="lesson-stats">
          <button className="btn btn-primary" onClick={() => go("review-1")}>Prep lesson: four-part structure →</button>
          <button className="btn" onClick={() => go("path")}>Guided path day 16</button>
          <button className="btn" onClick={() => go("home")}>← Home</button>
        </div>
      </header>

      <div className="drill">
        {QUESTIONS.map((x, i) => {
          const d = progress.drill[i] ?? {};
          return (
            <div key={i} className={`drill-q ${active === i ? "open" : ""} ${d.rating ? `rated-${d.rating}` : ""}`}>
              <button className="drill-head" onClick={() => open(active === i ? -1 : i)}>
                <span className="drill-n">{i + 1}</span>
                <span className="drill-text">{x.q}</span>
                {d.rating && <span className={`pill pill-${d.rating === "nailed" ? "good" : d.rating === "shaky" ? "warn" : "bad"}`}>{d.rating}</span>}
              </button>
              {active === i && (
                <div className="drill-body">
                  <div className="drill-stage">
                    <div className="timer-row">
                      <div className={`timer ${secs <= 20 ? "low" : ""}`}>{Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}</div>
                      <button className="btn btn-primary" onClick={() => setRunning(!running)}>{running ? "Pause" : secs === 120 ? "Start 2:00" : "Resume"}</button>
                      <button className="btn" onClick={() => { setRunning(false); setReveal(true); }}>Show outline</button>
                      <button className="btn btn-ghost" onClick={() => go(x.lesson)}>Revisit lesson</button>
                    </div>
                    {reveal && (
                      <>
                        <ul className="outline">{x.points.map((p) => <li key={p}>{p}</li>)}</ul>
                        <div className="rate">
                          How did it go?
                          <button className="btn btn-good" onClick={() => rate(i, "nailed")}>Nailed it</button>
                          <button className="btn btn-warn" onClick={() => rate(i, "shaky")}>Shaky</button>
                          <button className="btn btn-bad" onClick={() => rate(i, "missed")}>Missed points</button>
                        </div>
                      </>
                    )}
                  </div>
                  <textarea className="notes" rows={3} placeholder="What you'd say next time, with numbers from your runs" value={d.notes ?? ""} onChange={(e) => note(i, e.target.value)} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <section className="card">
        <h2>Using this in job applications</h2>
        <ul className="tasks plain">
          <li>Call the course builds <b>practice projects</b>. Only describe something as production experience if real users depended on it.</li>
          <li>Read each posting's requirements against what you actually ran here, and bring a real example from your own work where you have one.</li>
        </ul>
      </section>

      <section className="card">
        <h2>Back up your progress</h2>
        <p className="muted small">Progress is saved in this browser only. Copy it somewhere safe, or paste a backup to restore.</p>
        <div className="row-gap">
          <button className="btn" onClick={() => setIo(exportProgress())}>Export</button>
          <button className="btn" onClick={() => { try { importProgress(io); setIo("Restored."); } catch { setIo("That isn't valid backup JSON."); } }}>Import from box</button>
        </div>
        <textarea className="notes mono" rows={5} value={io} onChange={(e) => setIo(e.target.value)} placeholder="Backup JSON appears here" />
      </section>
    </div>
  );
}
