import { useState } from "react";
import { Code } from "../components/Code";

/** Real EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) output from the lab. */
const files = import.meta.glob("./plans/*.json", { eager: true, import: "default" }) as Record<string, any>;
const plan = (name: string) => files[`./plans/${name}.json`]?.[0];
export const sizes = files["./plans/sizes.json"] as Record<string, number>;

export interface QueryDef {
  id: string;
  title: string;
  sql: string;
  fix: string;
  fixSql: string;
  why: string;
  choices: { label: string; correct?: boolean; why: string }[];
}

export const QUERIES: QueryDef[] = [
  {
    id: "Q1", title: "Latest 20 orders for one tenant",
    sql: "SELECT id, total, created_at FROM orders\nWHERE tenant_id = 42\nORDER BY created_at DESC LIMIT 20;",
    fix: "Composite index: the filter column first, then the sort columns",
    fixSql: "CREATE INDEX CONCURRENTLY orders_tenant_created\n  ON orders (tenant_id, created_at DESC, id DESC);",
    why: "Postgres jumps to tenant 42 and reads the first 20 entries, already in order. No sort, no scan of the other 199 tenants.",
    choices: [
      { label: "(created_at)", why: "Sorted, but Postgres must walk recent orders of every tenant and filter out 199 of every 200 rows." },
      { label: "(tenant_id)", why: "Finds tenant 42's ~10,000 rows, but still has to sort them all to get the newest 20." },
      { label: "(tenant_id, created_at DESC, id DESC)", correct: true, why: "Equality column first, then the ORDER BY columns: the index returns rows already filtered and sorted." },
    ],
  },
  {
    id: "Q2", title: "Oldest 100 pending orders",
    sql: "SELECT id FROM orders\nWHERE status = 'pending'\nORDER BY created_at LIMIT 100;",
    fix: "Partial index on the 0.5% of rows that are pending",
    fixSql: "CREATE INDEX CONCURRENTLY orders_pending\n  ON orders (created_at) WHERE status = 'pending';",
    why: "The index only holds pending rows (240 KB instead of ~80 MB) and is sorted by created_at.",
    choices: [
      { label: "(status)", why: "Only two values, so it narrows poorly and leaves a sort. Postgres may ignore it." },
      { label: "(status, created_at)", why: "Works, but indexes all 2M rows to serve the 10,000 pending ones." },
      { label: "(created_at) WHERE status = 'pending'", correct: true, why: "Tiny, already sorted, and matches the WHERE clause exactly." },
    ],
  },
  {
    id: "Q3", title: "Case-insensitive email lookup",
    sql: "SELECT id FROM orders\nWHERE lower(email) = 'user1234567@example.com';",
    fix: "Expression index on lower(email)",
    fixSql: "CREATE INDEX CONCURRENTLY orders_email_lower\n  ON orders (lower(email));",
    why: "A plain index on email cannot serve lower(email). The expression in the index must match the query.",
    choices: [
      { label: "(email)", why: "The query applies lower() to the column, so this index cannot be used." },
      { label: "(lower(email))", correct: true, why: "Same expression as the WHERE clause: one index lookup." },
      { label: "GIN (email)", why: "GIN on text needs an operator class like pg_trgm and is for pattern search, not equality." },
    ],
  },
  {
    id: "Q4", title: "Page 401 with OFFSET",
    sql: "SELECT id, total FROM orders\nWHERE tenant_id = 42\nORDER BY created_at DESC, id DESC\nOFFSET 8000 LIMIT 20;",
    fix: "Keyset pagination: pass the last row of the previous page",
    fixSql: "SELECT id, total FROM orders\nWHERE tenant_id = 42\n  AND (created_at, id) < ($1, $2)\nORDER BY created_at DESC, id DESC LIMIT 20;",
    why: "OFFSET still produces and throws away 8,000 rows. Keyset starts at the right place in the Q1 index.",
    choices: [
      { label: "Add the Q1 index and keep OFFSET", why: "Helps a little (110 → 10.5 ms here) but still reads 8,020 rows. Deep pages stay slow." },
      { label: "Keyset: WHERE (created_at, id) < (last values)", correct: true, why: "Reads exactly 20 index entries on any page." },
      { label: "Raise work_mem", why: "Might keep the sort in memory, but the work of 8,020 rows remains." },
    ],
  },
  {
    id: "Q5", title: "Count partner-channel orders in JSONB",
    sql: "SELECT count(*) FROM orders\nWHERE meta @> '{\"channel\":\"partner\"}';",
    fix: "GIN index with jsonb_path_ops",
    fixSql: "CREATE INDEX CONCURRENTLY orders_meta\n  ON orders USING gin (meta jsonb_path_ops);",
    why: "GIN indexes the keys and values inside the JSON, so @> containment is an index lookup. jsonb_path_ops is smaller than the default class but only supports @>.",
    choices: [
      { label: "B-tree (meta)", why: "B-tree compares whole documents; it can't answer containment." },
      { label: "GIN (meta jsonb_path_ops)", correct: true, why: "Built for @> containment queries on JSONB." },
      { label: "Expression index on (meta->>'channel')", why: "Would work if the query used meta->>'channel' = 'partner', but this query uses @>." },
    ],
  },
];

interface PlanNode {
  "Node Type": string;
  "Index Name"?: string;
  "Relation Name"?: string;
  "Actual Rows": number;
  "Plan Rows": number;
  "Actual Total Time": number;
  "Rows Removed by Filter"?: number;
  "Shared Hit Blocks": number;
  "Shared Read Blocks": number;
  "Sort Method"?: string;
  "Sort Space Used"?: number;
  Filter?: string;
  "Index Cond"?: string;
  "Recheck Cond"?: string;
  Plans?: PlanNode[];
}

function PlanTree({ node, depth = 0, limited = false }: { node: PlanNode; depth?: number; limited?: boolean }) {
  const est = node["Plan Rows"], act = node["Actual Rows"];
  // Under a LIMIT the child stops early, so a low actual count is expected.
  const off = !limited && act > 0 && (est / act > 10 || act / est > 10);
  const blocks = node["Shared Hit Blocks"] + node["Shared Read Blocks"];
  const cond = node["Index Cond"] ?? node.Filter ?? node["Recheck Cond"];
  return (
    <div className="pnode" style={{ marginLeft: depth * 18 }}>
      <div className="pnode-head">
        <span className={`ptype ${/Seq Scan/.test(node["Node Type"]) ? "ptype-seq" : /Index|Bitmap/.test(node["Node Type"]) ? "ptype-idx" : ""}`}>{depth > 0 && "└ "}{node["Node Type"]}</span>
        {node["Index Name"] && <code>using {node["Index Name"]}</code>}
        {node["Relation Name"] && !node["Index Name"] && <code>on {node["Relation Name"]}</code>}
        <span className="ptime">{node["Actual Total Time"].toFixed(3)} ms</span>
      </div>
      <div className="pnode-stats">
        <span className={off ? "warn" : ""}>rows est {est.toLocaleString()} → actual {act.toLocaleString()}{off && " ⚠ estimate off by >10×"}{limited && est > act * 10 && " (stopped early by LIMIT)"}</span>
        {node["Rows Removed by Filter"] !== undefined && <span className="bad">removed by filter {node["Rows Removed by Filter"].toLocaleString()}</span>}
        <span>buffers {blocks.toLocaleString()} ({node["Shared Read Blocks"].toLocaleString()} from disk)</span>
        {node["Sort Method"] && <span>sort: {node["Sort Method"]} {node["Sort Space Used"]} kB</span>}
      </div>
      {cond && <div className="pnode-cond"><code>{cond}</code></div>}
      {node.Plans?.map((c, i) => <PlanTree key={i} node={c} depth={depth + 1} limited={limited || node["Node Type"] === "Limit"} />)}
    </div>
  );
}

const ms = (n: number) => (n < 1 ? n.toFixed(3) : n.toFixed(1));

export function PlanLab({ only }: { only?: string[] }) {
  const qs = QUERIES.filter((q) => !only || only.includes(q.id));
  const [qid, setQid] = useState(qs[0].id);
  const [phase, setPhase] = useState<"before" | "after" | "keyset">("before");
  const [picked, setPicked] = useState<Record<string, number>>({});
  const q = qs.find((x) => x.id === qid)!;
  const afterName = q.id === "Q4" ? "Q4_keyset" : `${q.id}_after`;
  const p = plan(phase === "before" ? `${q.id}_before` : phase === "keyset" ? "Q4_keyset" : `${q.id}_after`);
  const before = plan(`${q.id}_before`), after = plan(afterName);
  const choice = picked[q.id];
  const solved = choice !== undefined && q.choices[choice].correct;

  return (
    <div className="pg-lab">
      <div className="pg-tabs">
        {qs.map((x) => (
          <button key={x.id} className={`chip ${x.id === qid ? "chip-on" : ""}`} onClick={() => { setQid(x.id); setPhase("before"); }}>
            {x.id} {picked[x.id] !== undefined && x.choices[picked[x.id]].correct && "✓"}
          </button>
        ))}
      </div>
      <h4>{q.id}: {q.title}</h4>
      <Code code={q.sql} lang="sql" />

      <div className="pick">
        <div className="pick-q">Before you look at the fix: which change makes this fast?</div>
        {q.choices.map((c, i) => (
          <button key={i} className={`pick-opt ${choice === i ? (c.correct ? "right" : "wrong") : ""}`} onClick={() => { setPicked({ ...picked, [q.id]: i }); if (c.correct) setPhase(q.id === "Q4" ? "keyset" : "after"); }}>
            <code>{c.label}</code>
            {choice === i && <small>{c.why}</small>}
          </button>
        ))}
      </div>

      <div className="phase-toggle">
        <button className={`chip ${phase === "before" ? "chip-on" : ""}`} onClick={() => setPhase("before")}>Before: {ms(before["Execution Time"])} ms</button>
        {q.id === "Q4" && <button className={`chip ${phase === "after" ? "chip-on" : ""}`} onClick={() => setPhase("after")}>Index + OFFSET: {ms(plan("Q4_after")["Execution Time"])} ms</button>}
        <button className={`chip ${phase !== "before" && (q.id !== "Q4" || phase === "keyset") ? "chip-on" : ""}`} onClick={() => setPhase(q.id === "Q4" ? "keyset" : "after")}>
          {solved ? "" : "🔒 "}After fix: {ms(after["Execution Time"])} ms
        </button>
      </div>

      <div className="speed">
        <div className="speed-row"><span>before</span><div className="bar bar-bad" style={{ width: "100%" }} /><b>{ms(before["Execution Time"])} ms</b></div>
        <div className="speed-row"><span>after</span><div className="bar bar-good" style={{ width: `${Math.max(0.6, (after["Execution Time"] / before["Execution Time"]) * 100)}%` }} /><b>{ms(after["Execution Time"])} ms</b></div>
        <div className="muted small">{Math.round(before["Execution Time"] / after["Execution Time"]).toLocaleString()}× faster · buffers {(before.Plan["Shared Hit Blocks"] + before.Plan["Shared Read Blocks"]).toLocaleString()} → {(after.Plan["Shared Hit Blocks"] + after.Plan["Shared Read Blocks"]).toLocaleString()}</div>
      </div>

      <div className="plan-box">
        <div className="plan-title">EXPLAIN (ANALYZE, BUFFERS) · {phase === "before" ? "no index" : phase === "keyset" ? "keyset query" : "with index"} · planning {p["Planning Time"].toFixed(2)} ms · execution {ms(p["Execution Time"])} ms</div>
        <PlanTree node={p.Plan} />
      </div>

      {(solved || phase !== "before") && (
        <div className="fix">
          <div className="fix-title">Fix: {q.fix}</div>
          <Code code={q.fixSql} lang="sql" />
          <p>{q.why}</p>
        </div>
      )}
      <p className="muted small">Measured on PostgreSQL 15 with the lab's 2M rows, parallel workers off, after one warm-up run. Your numbers will differ; the plan shapes should not.</p>
    </div>
  );
}
