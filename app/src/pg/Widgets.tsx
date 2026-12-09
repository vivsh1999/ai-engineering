import { useEffect, useState } from "react";
import { sizes } from "./PlanLab";

const mb = (b: number) => `${(b / 1024 / 1024).toFixed(1)} MB`;

/* ───────────── Day 11: OFFSET vs keyset ───────────── */
export function KeysetViz() {
  const total = 10032; // tenant 42's rows in the lab
  const per = 20;
  const pages = Math.ceil(total / per);
  const [page, setPage] = useState(401);
  const offsetRead = Math.min(total, page * per);
  const dots = 120;
  const fillOffset = Math.round((offsetRead / total) * dots);
  const fillKeyset = Math.max(1, Math.round((per / total) * dots));
  return (
    <div className="pg-widget">
      <label className="slider">
        Page <b>{page}</b> of {pages} (OFFSET {((page - 1) * per).toLocaleString()})
        <input type="range" min={1} max={pages} value={page} onChange={(e) => setPage(Number(e.target.value))} />
      </label>
      <div className="dots-row">
        <span>OFFSET</span>
        <div className="dots">{Array.from({ length: dots }, (_, i) => <i key={i} className={i < fillOffset ? (i >= fillOffset - 1 ? "d-keep" : "d-waste") : ""} />)}</div>
        <b>{offsetRead.toLocaleString()} rows read</b>
      </div>
      <div className="dots-row">
        <span>Keyset</span>
        <div className="dots">{Array.from({ length: dots }, (_, i) => <i key={i} className={i >= fillOffset - fillKeyset && i < fillOffset ? "d-keep" : ""} />)}</div>
        <b>{per} rows read</b>
      </div>
      <p className="small">Each dot is ~{Math.round(total / dots)} rows of tenant 42. OFFSET walks every earlier row and throws it away; keyset seeks straight to the last row you showed.</p>
      <div className="measured">
        <b>Measured at page 401:</b> OFFSET with no index 110 ms · OFFSET with the Q1 index 10.5 ms (still a bitmap scan + sort of 10,032 rows) · keyset 0.07 ms.
      </div>
      <p className="muted small">Keyset's trade-off: no “jump to page 300”. You get next/previous, which is what infinite scroll and APIs need anyway. The ORDER BY must be unique, hence the id tiebreaker.</p>
    </div>
  );
}

/* ───────────── Day 10: what indexes cost ───────────── */
export function IndexCost() {
  const rows: [string, string][] = [
    ["orders (table)", "orders"],
    ["(tenant_id, created_at DESC, id DESC)", "orders_tenant_created"],
    ["(lower(email))", "orders_email_lower"],
    ["GIN (meta jsonb_path_ops)", "orders_meta"],
    ["(created_at) WHERE status='pending'", "orders_pending"],
  ];
  const max = sizes.orders;
  return (
    <div className="pg-widget">
      {rows.map(([label, key]) => (
        <div className="size-row" key={key}>
          <code>{label}</code>
          <div className="bar bar-neutral" style={{ width: `${Math.max(0.5, (sizes[key] / max) * 100)}%` }} />
          <b>{mb(sizes[key])}</b>
        </div>
      ))}
      <p className="small">Every index is written on every INSERT and on UPDATEs that touch its columns. The partial index is 0.1% of the table because it only holds pending rows.</p>
    </div>
  );
}

/* ───────────── Day 12: locks and the lock queue ───────────── */
interface LockStep {
  label: string;
  sql: string;
  rows: { s: string; state: string; wait?: string; blockedBy?: string; query: string }[];
  note: string;
}

const lockSteps = (timeout: boolean): LockStep[] => [
  {
    label: "A opens a transaction and reads", sql: "-- session A\nBEGIN;\nSELECT * FROM orders WHERE id = 1;  -- then goes idle",
    rows: [{ s: "A", state: "idle in transaction", query: "SELECT * FROM orders WHERE id = 1" }],
    note: "A now holds an ACCESS SHARE lock on orders until it commits. Harmless on its own.",
  },
  {
    label: "B runs a migration", sql: timeout ? "-- session B\nSET lock_timeout = '2s';\nALTER TABLE orders ADD COLUMN note text;" : "-- session B\nALTER TABLE orders ADD COLUMN note text;",
    rows: [
      { s: "A", state: "idle in transaction", query: "SELECT * FROM orders WHERE id = 1" },
      { s: "B", state: "active", wait: "Lock: relation", blockedBy: "{A}", query: "ALTER TABLE orders ADD COLUMN note text" },
    ],
    note: "ALTER TABLE needs ACCESS EXCLUSIVE, which conflicts with A's lock. B waits.",
  },
  timeout
    ? {
      label: "2 seconds later", sql: "ERROR:  canceling statement due to lock timeout",
      rows: [
        { s: "A", state: "idle in transaction", query: "SELECT * FROM orders WHERE id = 1" },
        { s: "C", state: "active", query: "SELECT … FROM orders WHERE tenant_id = 7" },
      ],
      note: "B gave up. Traffic keeps flowing. Retry the migration later, ideally in a loop with backoff.",
    }
    : {
      label: "Normal traffic arrives", sql: "-- session C (your API)\nSELECT … FROM orders WHERE tenant_id = 7;",
      rows: [
        { s: "A", state: "idle in transaction", query: "SELECT * FROM orders WHERE id = 1" },
        { s: "B", state: "active", wait: "Lock: relation", blockedBy: "{A}", query: "ALTER TABLE orders ADD COLUMN note text" },
        { s: "C", state: "active", wait: "Lock: relation", blockedBy: "{B}", query: "SELECT … FROM orders WHERE tenant_id = 7" },
        { s: "D", state: "active", wait: "Lock: relation", blockedBy: "{B}", query: "SELECT … FROM orders WHERE id = 99" },
      ],
      note: "This is the outage. C only needs ACCESS SHARE, but it queues behind B's pending ACCESS EXCLUSIVE request. Every query on orders now waits for A.",
    },
];

export function LockSim() {
  const [timeout, setTimeoutOn] = useState(false);
  const [i, setI] = useState(0);
  const steps = lockSteps(timeout);
  const st = steps[i];
  useEffect(() => setI(0), [timeout]);
  return (
    <div className="pg-widget">
      <label className="exp exp-inline"><input type="checkbox" checked={timeout} onChange={(e) => setTimeoutOn(e.target.checked)} /> <b>SET lock_timeout = '2s' before the ALTER</b></label>
      <div className="stepper">
        {steps.map((s, k) => <button key={k} className={`chip ${k === i ? "chip-on" : ""}`} onClick={() => setI(k)}>{k + 1}. {s.label}</button>)}
      </div>
      <pre className="sqlbox">{st.sql}</pre>
      <div className="small muted">SELECT pid, state, wait_event_type, pg_blocking_pids(pid) FROM pg_stat_activity …</div>
      <table className="activity">
        <thead><tr><th>session</th><th>state</th><th>waiting on</th><th>blocked_by</th><th>query</th></tr></thead>
        <tbody>
          {st.rows.map((r) => (
            <tr key={r.s} className={r.blockedBy ? "blocked" : ""}><td>{r.s}</td><td>{r.state}</td><td>{r.wait ?? ""}</td><td>{r.blockedBy ?? ""}</td><td><code>{r.query}</code></td></tr>
          ))}
        </tbody>
      </table>
      <p className={i === 2 && !timeout ? "bad" : ""}>{st.note}</p>
      <div className="row-gap">
        <button className="btn" disabled={i === 0} onClick={() => setI(i - 1)}>← Back</button>
        <button className="btn btn-primary" disabled={i === steps.length - 1} onClick={() => setI(i + 1)}>Next →</button>
      </div>
    </div>
  );
}

/* ───────────── Day 12: MVCC and bloat ───────────── */
export function BloatSim() {
  const [live] = useState(1000);
  const [dead, setDead] = useState(0);
  const [longTx, setLongTx] = useState(false);
  const [msg, setMsg] = useState("Each UPDATE writes a new row version and leaves the old one dead.");
  const pinned = longTx ? dead : 0;
  const update = () => { setDead((d) => d + 200); setMsg("200 rows updated: 200 new versions, 200 dead ones."); };
  const vacuum = () => {
    if (longTx) setMsg("VACUUM ran but removed nothing: an open transaction might still need those old versions.");
    else { setDead(0); setMsg("VACUUM marked the dead versions as free space. The table file does not shrink, but new rows reuse it."); }
  };
  const total = live + dead;
  return (
    <div className="pg-widget">
      <div className="tuples">
        <div className="tuple-bar">
          <div className="t-live" style={{ flex: live }}>live {live}</div>
          {dead > 0 && <div className={`t-dead ${pinned ? "t-pinned" : ""}`} style={{ flex: dead }}>dead {dead}</div>}
        </div>
        <div className="small muted">table size ≈ {total} row versions · n_dead_tup = {dead}</div>
      </div>
      <div className="row-gap">
        <button className="btn" onClick={update}>UPDATE 200 rows</button>
        <button className="btn" onClick={vacuum}>VACUUM</button>
        <button className={`btn ${longTx ? "btn-bad" : ""}`} onClick={() => { setLongTx(!longTx); setMsg(longTx ? "The old transaction committed. VACUUM can clean up again." : "A report opened a transaction and left it running (idle in transaction)."); }}>
          {longTx ? "COMMIT the long transaction" : "BEGIN a long transaction"}
        </button>
      </div>
      <p>{msg}</p>
      <p className="muted small">That is why a forgotten BEGIN in a BI tool bloats busy tables. Find it with <code>now() - xact_start</code> in pg_stat_activity, and set <code>idle_in_transaction_session_timeout</code>.</p>
    </div>
  );
}

/* ───────────── Day 12–13: job queue with SKIP LOCKED ───────────── */
export function SkipLockedSim() {
  const [skip, setSkip] = useState(true);
  const jobs = 12;
  const workers = ["W1", "W2", "W3"];
  const claim = (w: number) => skip ? Array.from({ length: 4 }, (_, k) => w * 4 + k) : w === 0 ? [0, 1, 2, 3] : [];
  return (
    <div className="pg-widget">
      <label className="exp exp-inline"><input type="checkbox" checked={skip} onChange={(e) => setSkip(e.target.checked)} /> <b>FOR UPDATE SKIP LOCKED</b> (off: plain FOR UPDATE)</label>
      <div className="jobs">
        {Array.from({ length: jobs }, (_, j) => {
          const owner = workers.findIndex((_, w) => claim(w).includes(j));
          return <div key={j} className={`job ${owner >= 0 ? `job-w${owner}` : ""}`}>#{j + 1}<small>{owner >= 0 ? workers[owner] : "open"}</small></div>;
        })}
      </div>
      <div className="worker-row">
        {workers.map((w, k) => (
          <div key={w} className="worker"><b>{w}</b> {skip || k === 0 ? `took ${claim(k).length} jobs` : "⏳ waiting on W1's row locks"}</div>
        ))}
      </div>
      <p className="small">{skip ? "Each worker skips rows another worker has locked, so three workers drain the queue in parallel." : "W2 and W3 select the same first rows as W1 and block until W1 commits. You have three workers doing the work of one."}</p>
    </div>
  );
}

/* ───────────── Day 13: partitions and pruning ───────────── */
export function PartitionViz() {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const [from, setFrom] = useState(9);
  const [to, setTo] = useState(10);
  const [wrapped, setWrapped] = useState(false);
  const lo = Math.min(from, to), hi = Math.max(from, to);
  const scanned = (m: number) => wrapped || (m >= lo && m <= hi);
  const where = wrapped
    ? `WHERE date_trunc('month', created_at) BETWEEN '2026-${String(lo + 1).padStart(2, "0")}-01' AND '2026-${String(hi + 1).padStart(2, "0")}-01'`
    : `WHERE created_at >= '2026-${String(lo + 1).padStart(2, "0")}-01' AND created_at < '2026-${String(hi + 2 > 12 ? 1 : hi + 2).padStart(2, "0")}-01'`;
  return (
    <div className="pg-widget">
      <div className="row-gap">
        <label className="small">from <select value={from} onChange={(e) => setFrom(Number(e.target.value))}>{months.map((m, i) => <option key={m} value={i}>{m}</option>)}</select></label>
        <label className="small">to <select value={to} onChange={(e) => setTo(Number(e.target.value))}>{months.map((m, i) => <option key={m} value={i}>{m}</option>)}</select></label>
        <label className="exp exp-inline"><input type="checkbox" checked={wrapped} onChange={(e) => setWrapped(e.target.checked)} /> wrap the column in a function</label>
      </div>
      <pre className="sqlbox">{`SELECT count(*) FROM orders\n${where};`}</pre>
      <div className="parts">
        {months.map((m, i) => <div key={m} className={`part ${scanned(i) ? "part-on" : ""}`}>orders_2026_{String(i + 1).padStart(2, "0")}<small>{scanned(i) ? "scanned" : "pruned"}</small></div>)}
      </div>
      <p className="small">
        {wrapped
          ? "date_trunc() on the column hides the range from the planner, so every partition is scanned. Same rule as indexes: compare the bare column."
          : `The planner reads only ${hi - lo + 1} of 12 partitions. Old months can be detached and dropped in milliseconds instead of a huge DELETE.`}
      </p>
    </div>
  );
}

/* ───────────── Day 13: pg_stat_statements ───────────── */
const STATEMENTS = [
  { q: "SELECT … FROM orders WHERE tenant_id = $1 ORDER BY created_at DESC LIMIT $2", calls: 1_840_000, mean: 0.9 },
  { q: "SELECT count(*) FROM orders WHERE meta @> $1", calls: 1_200, mean: 246 },
  { q: "UPDATE jobs SET locked_at = now() WHERE id IN (…) RETURNING id", calls: 410_000, mean: 1.8 },
  { q: "SELECT id FROM orders WHERE lower(email) = $1", calls: 5_200, mean: 232 },
  { q: "INSERT INTO orders (…) VALUES (…)", calls: 900_000, mean: 0.4 },
];

export function StatStatements() {
  const [sort, setSort] = useState<"total" | "mean" | "calls">("mean");
  const [answer, setAnswer] = useState<number | null>(null);
  const rows = STATEMENTS.map((s) => ({ ...s, total: s.calls * s.mean })).sort((a, b) => b[sort] - a[sort]);
  const best = STATEMENTS.reduce((bi, s, i, arr) => (s.calls * s.mean > arr[bi].calls * arr[bi].mean ? i : bi), 0);
  return (
    <div className="pg-widget">
      <p className="small">Sample numbers for practice. Which query should you fix first? Sort the columns, then click a row.</p>
      <div className="row-gap">
        {(["mean", "calls", "total"] as const).map((k) => <button key={k} className={`chip ${sort === k ? "chip-on" : ""}`} onClick={() => setSort(k)}>ORDER BY {k === "total" ? "total_exec_time" : k === "mean" ? "mean_exec_time" : "calls"} DESC</button>)}
      </div>
      <table className="activity clickable">
        <thead><tr><th>calls</th><th>mean ms</th><th>total s</th><th>query</th></tr></thead>
        <tbody>
          {rows.map((r) => {
            const idx = STATEMENTS.findIndex((s) => s.q === r.q);
            return (
              <tr key={r.q} onClick={() => setAnswer(idx)} className={answer === idx ? (idx === best ? "right" : "wrong") : ""}>
                <td>{r.calls.toLocaleString()}</td><td>{r.mean}</td><td>{Math.round(r.total / 1000).toLocaleString()}</td><td><code>{r.q}</code></td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {answer !== null && (
        <p className={answer === best ? "good" : "bad"}>
          {answer === best
            ? "Right. It takes the most database time in total. Each call is fast, but it runs 1.8M times; shaving 0.5 ms off each call saves 15 minutes of database time per 1.8M calls."
            : "Not the biggest win. Sort by total_exec_time: the slowest single query is not always the one costing you the most."}
        </p>
      )}
    </div>
  );
}
