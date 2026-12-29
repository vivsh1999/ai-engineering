import type { Lesson } from "./types";
import { pgvectorGym } from "../sims/subjects";
import setupSql from "../../../pg/setup.sql?raw";
import qSql from "../../../pg/q.sql?raw";
import idxSql from "../../../pg/idx.sql?raw";
import keysetSql from "../../../pg/keyset.sql?raw";
import moreSql from "../../../pg/more.sql?raw";

const PGDOCS = "https://www.postgresql.org/docs/current";

export const PG_LESSONS: Lesson[] = [
  {
    id: "pg-1", track: "postgres", day: 0, minutes: 50,
    title: "Documents → tables (from Mongo)",
    scenario: "Your MERN app stores orders as nested Mongo documents. Finance wants reliable joins and constraints in Postgres.",
    intro: `Coming from **MongoDB / Mongoose**, the hard shift is modeling:

| Mongo habit | Postgres |
| --- | --- |
| One fat document with nested arrays | Tables + foreign keys (or JSONB when you truly need flexible shape) |
| \`userId\` as a loose field | \`REFERENCES users(id)\` |
| Embed address on every order | \`addresses\` table or typed columns — pick consistency |
| “We’ll validate in the app” | Constraints enforce it for every client (API, agent, BI) |

**Normalize** when you query/update pieces independently (line items, payments). **Keep JSONB** for sparse metadata you filter with GIN — not as a dump of the whole domain.

Agents and LangGraph checkpoints often land in Postgres too: treat the database as part of the runtime, not an afterthought.`,
    goals: [
      "Redraw a nested order document as tables + FKs",
      "Say when JSONB is honest vs lazy",
      "Name constraints as shared validation across API and agents",
    ],
    pitfalls: [
      "1:1 copying every Mongo collection as one JSONB blob",
      "No primary keys / natural keys for idempotent agent writes",
      "Assuming Mongoose required paths equal DB constraints",
    ],
    code: [
      {
        label: "mongo_doc.json",
        lang: "ts",
        code: `{
  "_id": "o1",
  "tenantId": 42,
  "email": "a@b.com",
  "lines": [{ "sku": "X", "qty": 2, "price": 10 }],
  "meta": { "channel": "partner" }
}
`,
      },
      {
        label: "schema.sql",
        lang: "sql",
        code: `CREATE TABLE orders (
  id          text PRIMARY KEY,
  tenant_id   int NOT NULL,
  email       text NOT NULL,
  meta        jsonb NOT NULL DEFAULT '{}'
);
CREATE TABLE order_lines (
  id        bigserial PRIMARY KEY,
  order_id  text NOT NULL REFERENCES orders(id),
  sku       text NOT NULL,
  qty       int NOT NULL CHECK (qty > 0),
  price     numeric NOT NULL
);
`,
      },
    ],
    quiz: [
      { q: "Nested line items you update independently fit…", options: ["One Mongo-shaped JSONB only", "A child table with FK", "CSS variables", "Arena Elo"], answer: 1, why: "Normalize independent lifecycle." },
      { q: "Best use of JSONB here?", options: ["The entire order always", "Sparse meta you filter with GIN", "Replace primary keys", "Disable constraints"], answer: 1, why: "Flexible edge, not the whole model." },
      { q: "App-only validation vs DB constraints…", options: ["Equivalent", "Agents/BI can bypass the app — constraints still hold", "Postgres ignores CHECK", "Only Mongo needs rules"], answer: 1, why: "Multiple writers." },
    ],
    practice: [
      "Take one Mongoose schema you know and list tables + FKs.",
      "Mark two fields that should stay JSONB meta.",
      "Suppliers sometimes send the same invoice twice. Write the primary or unique key that would stop a second row being inserted.",
    ],
    interview: [
      { q: "How do you move a nested Mongo order into Postgres?", a: "I split independent parts into tables with foreign keys, keep sparse metadata in JSONB, and put real constraints in the database so every client — API, agent, or BI — sees the same rules." },
    ],
    resources: [
      { label: "Table basics", href: `${PGDOCS}/ddl-basics.html` },
      { label: "JSONB", href: `${PGDOCS}/datatype-json.html` },
    ],
  },
  {
    id: "pg-2", track: "postgres", day: 0, minutes: 50,
    title: "Find / populate → SQL",
    scenario: "You know \`Order.find({ tenantId }).populate('user')\`. You need the same read in SQL without guessing JOIN syntax.",
    intro: `Map the queries you already write:

| Mongo / Mongoose | SQL |
| --- | --- |
| \`find({ tenantId: 42 })\` | \`WHERE tenant_id = 42\` |
| \`populate('user')\` | \`JOIN users ON users.id = orders.user_id\` |
| \`aggregate\` + \`$group\` | \`GROUP BY\` + aggregates |
| \`sort({ createdAt: -1 }).limit(20)\` | \`ORDER BY created_at DESC LIMIT 20\` |
| \`skip(40).limit(20)\` | \`OFFSET\` (prefer **keyset** later — same deep-page pain as big skips) |

\`populate\` hides a second query or a join strategy; SQL makes you choose. Start with explicit JOINs and read the plan in later lessons.`,
    goals: [
      "Translate find/populate/sort into SELECT/JOIN/ORDER BY",
      "Relate aggregation pipelines to GROUP BY",
      "Flag OFFSET/skip as a shared deep-pagination smell",
    ],
    pitfalls: [
      "SELECT * in hot paths",
      "JOIN without thinking about row multiplication",
      "Assuming populate was “free”",
    ],
    code: [
      {
        label: "mongo.js",
        lang: "ts",
        code: `// Mongoose-shaped sketch
await Order.find({ tenantId: 42 })
  .sort({ createdAt: -1 })
  .limit(20)
  .populate("user");
`,
      },
      {
        label: "query.sql",
        lang: "sql",
        code: `SELECT o.id, o.created_at, u.email
FROM orders o
JOIN users u ON u.id = o.user_id
WHERE o.tenant_id = 42
ORDER BY o.created_at DESC, o.id DESC
LIMIT 20;
`,
      },
    ],
    quiz: [
      { q: "populate('user') is closest to…", options: ["VACUUM", "JOIN users …", "CREATE INDEX only", "GraphQL SDL"], answer: 1, why: "Bring related rows." },
      { q: "Large skip/OFFSET is…", options: ["Always O(1)", "Often scans/discards skipped rows — both Mongo and SQL", "Required for keyset", "Only a CSS issue"], answer: 1, why: "Same deep-page problem." },
      { q: "$group by status maps to…", options: ["GROUP BY status", "DROP TABLE", "Bearer JWT", "HNSW"], answer: 0, why: "Aggregates." },
    ],
    practice: [
      "Rewrite one real Mongoose find+populate as SQL.",
      "Write a GROUP BY that matches a $group you know.",
      "Note where you’d add a unique ORDER BY tiebreaker for keyset later.",
    ],
    interview: [
      { q: "How do you express Mongoose populate in SQL?", a: "A JOIN (or a second query you batch yourself) on the foreign key. I select only the columns I need, sort with a stable key, and I don’t pretend populate was free — it was still data access." },
    ],
    resources: [
      { label: "SELECT / JOIN", href: `${PGDOCS}/queries.html` },
      { label: "Aggregate functions", href: `${PGDOCS}/functions-aggregate.html` },
    ],
  },
  {
    id: "pg-3", track: "postgres", day: 0, minutes: 45,
    title: "Schema-less → constraints & migrations",
    scenario: "In Mongo you “just added a field.” A Postgres migration locks the table at noon and the site stalls.",
    intro: `Mongo’s flexibility moves the cost to **readers** (every shape is possible). Postgres asks you to **migrate**:

- \`NOT NULL\`, \`CHECK\`, \`UNIQUE\`, \`FOREIGN KEY\` — shared rules
- Expand/contract migrations beat big-bang rewrites
- Adding a nullable column is usually cheap; backfills and \`NOT NULL\` need a plan
- \`lock_timeout\` on DDL so you fail fast instead of queueing the site (deep dive in the locks lesson)

MERN analogy: Mongoose validation helps the Node process; migrations + constraints help every process — including agents with their own connection string.`,
    goals: [
      "Contrast “add a field” with a migration mindset",
      "List constraints that replace app-only validation",
      "Name expand/contract and lock_timeout as safety habits",
    ],
    pitfalls: [
      "Long ACCESS EXCLUSIVE migrations without lock_timeout",
      "Backfilling millions of rows in one transaction",
      "Trusting only Pydantic/Mongoose while agents write SQL",
    ],
    code: [
      {
        label: "migrate.sql",
        lang: "sql",
        code: `-- Expand: add nullable column (keep old writers working)
ALTER TABLE orders ADD COLUMN priority int;
-- App starts writing priority
-- Backfill in batches…
-- Contract: enforce
ALTER TABLE orders ALTER COLUMN priority SET DEFAULT 0;
ALTER TABLE orders ALTER COLUMN priority SET NOT NULL;
-- SET lock_timeout = '2s'; before scary DDL on busy tables
`,
      },
    ],
    quiz: [
      { q: "“Just add a field” in Mongo vs Postgres…", options: ["Identical cost", "Postgres usually needs a migration + reader/writer plan", "Postgres forbids new columns", "Only GraphQL can add fields"], answer: 1, why: "Schema is real." },
      { q: "CHECK / FK help because…", options: ["They replace indexes", "Every client must obey — not only your Express app", "They speed Arena", "They disable MVCC"], answer: 1, why: "Shared enforcement." },
      { q: "Before ALTER on a hot table…", options: ["SET lock_timeout so you fail fast", "Open a day-long transaction", "Disable auth", "Drop replicas"], answer: 0, why: "Outage prevention." },
    ],
    practice: [
      "Write an expand/contract plan for adding orders.priority.",
      "List three constraints you’d put on order_lines.",
      "Note one migration you’d never run without lock_timeout.",
    ],
    interview: [
      { q: "How do you change schema safely coming from Mongo?", a: "I use expand/contract migrations, add constraints once backfill is done, and set lock_timeout on DDL so a blocked ALTER can’t take the site down. App validation isn’t enough when agents and BI share the database." },
    ],
    resources: [
      { label: "Constraints", href: `${PGDOCS}/ddl-constraints.html` },
      { label: "ALTER TABLE", href: `${PGDOCS}/sql-altertable.html` },
    ],
  },
  {
    id: "pg-9", track: "postgres", day: 0, minutes: 110,
    title: "Reading EXPLAIN (ANALYZE, BUFFERS)",
    scenario: "A multi-tenant SaaS orders table: 2 million rows, 200 tenants. Five queries are slow.",
    intro: `Tuning is a loop: **find** the expensive query, **read** its plan, **change one thing**, **measure** again. (Mongo’s \`explain("executionStats")\` is the cousin habit — here the vocabulary is nodes, buffers, and row estimates.)


\`EXPLAIN\` shows the plan the optimiser chose; \`ANALYZE\` actually runs it and adds real row counts and times; \`BUFFERS\` shows how many 8 kB pages were touched (and how many came from disk). Read plans **inside out**: the most indented node runs first and feeds its parent.

Four things to check on every node:
- **Scan type**: Seq Scan over a big table with a selective filter is the classic smell
- **Rows Removed by Filter**: work done and thrown away
- **Estimated vs actual rows**: a 10× gap means stale or missing statistics, and bad plans follow
- **Sort** nodes above a scan: an index in the right order can remove them

The plans below are real output from the lab database, captured on PostgreSQL 15.`,
    goals: ["Load the lab and explain all five queries", "Read a plan inside out and spot the expensive node", "Compare estimated and actual rows", "Use BUFFERS to see I/O"],
    pitfalls: ["EXPLAIN without ANALYZE: estimates only", "Timing a cold cache once and calling it a result", "Running EXPLAIN ANALYZE on a DELETE in production (it executes!)"],
    widget: "planlab",
    code: [
      { label: "setup.sql", lang: "sql", code: setupSql, path: "pg/setup.sql", run: "psql -d study -f pg/setup.sql   # drops orders and jobs!" },
      { label: "q.sql", lang: "sql", code: qSql, path: "pg/q.sql", run: "psql -d study -f pg/q.sql" },
    ],
    quiz: [
      { q: "Q1 before: Seq Scan returns 10,032 rows, removes 1,989,968, then Sort keeps 20. What's the cost driver?", options: ["The sort", "Reading 2M rows to keep 10k", "Planning time", "Network"], answer: 1, why: "26,670 buffers touched for 20 rows. The sort is cheap by comparison." },
      { q: "EXPLAIN ANALYZE on an UPDATE…", options: ["Only estimates", "Actually performs the update", "Is not allowed", "Locks nothing"], answer: 1, why: "Wrap it in BEGIN … ROLLBACK if you must." },
      { q: "Estimated 50 rows, actual 50,000. First thing to try?", options: ["Add an index", "ANALYZE the table (refresh statistics)", "Increase work_mem", "VACUUM FULL"], answer: 1, why: "The planner chose a plan for 50 rows. Fix the estimate and the plan often fixes itself." },
    ],
    practice: ["Load the data with setup.sql (use a throwaway database).", "Explain all five queries and write down, for each: scan type, rows removed, buffers.", "In the lab below, predict the fix for each query before unlocking it."],
    interview: [
      { q: "A query was fast last week and is slow today. What do you check first?", a: "Get the current plan with EXPLAIN (ANALYZE, BUFFERS) and compare with the old one if I have it (pg_stat_statements, auto_explain). The usual causes: stale statistics after a big data change (estimates vs actuals off; run ANALYZE), a parameter value with very different selectivity, table or index bloat, a dropped or invalid index, or lock waits rather than slow execution (check pg_stat_activity wait events)." },
    ],
    resources: [
      { label: "Using EXPLAIN", href: `${PGDOCS}/using-explain.html` },
      { label: "explain.dalibo.com (plan visualiser)", href: "https://explain.dalibo.com/" },
      { label: "Statistics used by the planner", href: `${PGDOCS}/planner-stats.html` },
    ],
  },
  {
    id: "pg-10", track: "postgres", day: 0, minutes: 110,
    title: "Composite, partial, expression and GIN indexes",
    scenario: "Fix Q1, Q2, Q3 and Q5 with one index each, re-measuring after every change.",
    intro: `Pick the index from the **query shape** (same instinct as Mongo compound indexes — **equality fields first**, then sort/range):

- **Composite** \`(a, b, c)\`: equality columns first, then range/sort columns in ORDER BY order. Serves filters on a, a+b, a+b+c, not b alone.
- **Partial** \`... WHERE status = 'pending'\`: index only the rows you query. Tiny and fast for skewed data.
- **Expression** \`(lower(email))\`: must match the expression in the WHERE clause exactly.
- **GIN** for “contains” on JSONB, arrays and full-text. \`jsonb_path_ops\` is smaller but supports only \`@>\`.

Create them with \`CREATE INDEX CONCURRENTLY\` on live tables (it can't run inside a transaction), and remember every index slows writes and takes disk.`,
    goals: ["Choose index type and column order from the query", "Add one index at a time and re-measure", "Weigh read speed against write cost and size"],
    pitfalls: ["Wrong column order in a composite index", "Indexing low-cardinality columns alone", "A plain index for a lower(...) query", "CREATE INDEX without CONCURRENTLY on a busy table"],
    widgets: ["planlab", "index-cost"],
    code: [{ label: "idx.sql", lang: "sql", code: idxSql, path: "pg/idx.sql", run: "psql -d study -f pg/idx.sql && psql -d study -f pg/q.sql" }],
    quiz: [
      { q: "Index (tenant_id, created_at). Which query can use it fully?", options: ["WHERE created_at > now() - '1 day'", "WHERE tenant_id = 42 ORDER BY created_at DESC", "WHERE status = 'paid'", "ORDER BY total"], answer: 1, why: "Leading column equality, then the sort column." },
      { q: "Why is the partial pending index 240 kB while the email index is ~77 MB?", options: ["Compression", "It only contains the 0.5% of rows that are pending", "It's a GIN index", "Email strings are long"], answer: 1, why: "Partial indexes store only rows matching their WHERE." },
      { q: "Why might Postgres ignore your index?", options: ["Indexes are optional hints only", "The filter matches a big share of the table, stats are stale, or the expression/type doesn't match", "It always prefers seq scans", "Too many indexes"], answer: 1, why: "For non-selective filters a sequential scan is genuinely cheaper." },
    ],
    practice: ["Add one index at a time from idx.sql and re-run q.sql after each.", "Check sizes with pg_relation_size and idx_scan in pg_stat_user_indexes."],
    interview: [
      { q: "Why might Postgres ignore an index?", a: "Because it estimates a sequential scan is cheaper: the filter matches a large fraction of rows, or statistics are stale so it thinks so. Or the index can't be used at all: the query wraps the column in a function, there's an implicit type cast, the leading column of a composite index isn't constrained, or for LIKE the pattern starts with a wildcard. I check with EXPLAIN and compare estimates to actuals." },
    ],
    resources: [
      { label: "Multicolumn indexes", href: `${PGDOCS}/indexes-multicolumn.html` },
      { label: "Partial indexes", href: `${PGDOCS}/indexes-partial.html` },
      { label: "Indexes on expressions", href: `${PGDOCS}/indexes-expressional.html` },
      { label: "GIN and jsonb_path_ops", href: `${PGDOCS}/datatype-json.html#JSON-INDEXING` },
      { label: "Use The Index, Luke", href: "https://use-the-index-luke.com/" },
    ],
  },
  {
    id: "pg-11", track: "postgres", day: 0, minutes: 100,
    title: "Pagination, joins, work_mem and statistics",
    scenario: "Page 401 of a tenant's orders takes 110 ms. Rewrite OFFSET as keyset, then join a tenants table.",
    intro: `\`OFFSET n\` doesn't skip rows: it produces them and throws them away — same deep-page pain as large Mongo \`skip\`. **Keyset pagination** remembers the last row shown and asks for rows after it: \`WHERE (created_at, id) < ($1, $2)\`. The ORDER BY must be unique, hence the id tiebreaker.

Joins: the planner picks **nested loop** (small outer side + index on inner), **hash join** (bigger sets, needs memory), or **merge join** (both sides sorted). If a hash or sort exceeds \`work_mem\` it spills to disk; EXPLAIN shows “external merge” or batches > 1.

Statistics drive all of it. \`ANALYZE\` refreshes them; \`ALTER TABLE ... ALTER COLUMN ... SET STATISTICS\` and extended statistics help with skew and correlated columns.`,
    goals: ["Rewrite OFFSET as keyset", "Recognise nested loop, hash and merge joins", "Spot a sort or hash spilling past work_mem"],
    pitfalls: ["Keyset on a non-unique sort key (rows skipped or repeated)", "Raising work_mem globally (it's per operation, per connection)", "Forgetting ANALYZE after a bulk load"],
    widget: "keyset",
    code: [{ label: "keyset.sql", lang: "sql", code: keysetSql, path: "pg/keyset.sql", run: "psql -d study -f pg/keyset.sql" }],
    quiz: [
      { q: "Q4 with the composite index and OFFSET 8000 took 10.5 ms. Why not ~0.1 ms like keyset?", options: ["The index was not used", "It still read and sorted ~10,000 rows to discard 8,000", "Cold cache", "Planning overhead"], answer: 1, why: "The captured plan: bitmap scan of 10,032 rows, then a top-N sort." },
      { q: "Why add id to ORDER BY created_at DESC for keyset?", options: ["Style", "created_at can repeat; a unique tiebreaker makes 'after this row' well-defined", "Faster sorts", "Required by Postgres"], answer: 1, why: "Without it, rows with equal timestamps can be skipped or duplicated across pages." },
      { q: "SET work_mem = '1GB' globally. Risk?", options: ["None", "Each sort/hash in each connection may use up to 1 GB: memory blowups", "Queries get slower", "Indexes stop working"], answer: 1, why: "Raise it per session or per role for the queries that need it." },
    ],
    practice: ["Rewrite Q4 as keyset (pg/keyset.sql shows how to get the cursor values).", "Create a tenants table (200 rows), join it, and identify the join type in EXPLAIN.", "Run a big sort with work_mem = '64kB' and find “external merge” in the plan."],
    interview: [
      { q: "Why is OFFSET pagination a problem at depth, and what do you use instead?", a: "OFFSET still materializes and discards skipped rows, so page 400 gets linearly slower. Keyset pagination remembers the last (created_at, id) and asks for rows after that unique cursor. Keep ORDER BY unique, raise work_mem only for the sessions that need big hashes/sorts, and ANALYZE after bulk loads so join plans stay honest." },
    ],
    resources: [
      { label: "Keyset pagination (Use The Index, Luke)", href: "https://use-the-index-luke.com/no-offset" },
      { label: "Resource consumption: work_mem", href: `${PGDOCS}/runtime-config-resource.html` },
      { label: "Extended statistics", href: `${PGDOCS}/planner-stats.html#PLANNER-STATS-EXTENDED` },
    ],
  },
  {
    id: "pg-12", track: "postgres", day: 0, minutes: 110,
    title: "MVCC, vacuum, locks and safe migrations",
    scenario: "A migration on orders takes the site down at noon. Find out why, and make job workers stop blocking each other.",
    intro: `**MVCC**: an UPDATE writes a new row version and marks the old one dead. Readers never block writers. \`VACUUM\` later reclaims dead versions, but only those no open transaction could still see. One long or idle-in-transaction session holds back cleanup everywhere: that's **bloat**. (Mongo multi-doc transactions exist; Postgres MVCC + vacuum is the everyday performance story.)

**Locks**: \`ALTER TABLE\` needs ACCESS EXCLUSIVE. If any transaction holds even a read lock on the table, the ALTER waits, and every new query queues **behind the ALTER**. Always \`SET lock_timeout\` first so the migration fails fast instead of causing an outage.

**Queues**: \`FOR UPDATE SKIP LOCKED\` lets many workers claim different jobs without waiting on each other.`,
    goals: ["Explain why a long transaction causes bloat", "Reproduce the lock queue and fix it with lock_timeout", "Build a job queue with SKIP LOCKED"],
    pitfalls: ["Idle-in-transaction sessions from BI tools or forgotten BEGINs", "ALTER TABLE without lock_timeout", "CREATE INDEX CONCURRENTLY inside a migration tool's transaction"],
    widgets: ["locks", "bloat", "skiplocked"],
    code: [{ label: "more.sql", lang: "sql", code: moreSql, path: "pg/more.sql", run: "psql -d study -f pg/more.sql" }],
    quiz: [
      { q: "Session A is idle in transaction after a SELECT. B runs ALTER TABLE. C runs a SELECT. C…", options: ["Runs immediately", "Waits behind B", "Fails", "Blocks A"], answer: 1, why: "C's lock is compatible with A's but queues behind B's pending exclusive request." },
      { q: "Why does a long-running transaction cause bloat?", options: ["It holds more memory", "VACUUM can't remove row versions it might still need to see", "It writes more WAL", "It disables autovacuum"], answer: 1, why: "Dead tuples pile up until it ends. Check xact_start in pg_stat_activity." },
      { q: "Three workers SELECT … FOR UPDATE LIMIT 10 on the same queue. Without SKIP LOCKED…", options: ["They grab different rows", "Two of them wait for the first to commit", "Postgres errors", "Rows are processed twice"], answer: 1, why: "They all try to lock the same first rows." },
    ],
    practice: ["Hold a transaction open in one psql session and watch another block (pg_blocking_pids).", "Repeat with SET lock_timeout = '2s' before the ALTER.", "Run the SKIP LOCKED query from two sessions at once and compare ids."],
    interview: [
      { q: "Why does a long-running transaction cause bloat?", a: "Under MVCC, updates and deletes leave dead row versions. VACUUM can only remove versions older than the oldest snapshot still in use. A long or idle-in-transaction session pins that horizon, so dead tuples accumulate in every busy table, scans slow down and tables grow. Fix: find it via pg_stat_activity (xact_start), end it, and set idle_in_transaction_session_timeout." },
      { q: "How would you add an index or column to a busy table?", a: "Index: CREATE INDEX CONCURRENTLY, outside a transaction, and check it's valid afterwards. Column: in modern Postgres adding a nullable column or one with a constant default is metadata-only, but it still needs an ACCESS EXCLUSIVE lock briefly, so I SET lock_timeout to a few seconds and retry with backoff. Backfills go in small batches, and NOT NULL is added via a CHECK constraint NOT VALID, then VALIDATE." },
    ],
    resources: [
      { label: "MVCC introduction", href: `${PGDOCS}/mvcc-intro.html` },
      { label: "Routine vacuuming", href: `${PGDOCS}/routine-vacuuming.html` },
      { label: "Explicit locking (lock conflict table)", href: `${PGDOCS}/explicit-locking.html` },
      { label: "SELECT … SKIP LOCKED", href: `${PGDOCS}/sql-select.html#SQL-FOR-UPDATE-SHARE` },
    ],
  },
  {
    id: "pg-13", track: "postgres", day: 0, minutes: 110,
    title: "pg_stat_statements, pooling and partitioning",
    scenario: "Find the query costing the most database time, survive 2,000 app connections, and partition orders by month.",
    intro: `\`pg_stat_statements\` aggregates every normalised query: calls, total and mean time, rows. **Sort by total_exec_time** to find where the database spends its time; a fast query called millions of times often beats the slowest one. It must be in \`shared_preload_libraries\`.

**Connections** are processes in Postgres: each costs memory (Node apps that open a pool per serverless instance hit this hard — same class of storm as too many Mongo client connections). Put **PgBouncer** (transaction pooling) or your platform's pooler in front, and keep app pools small.

**Partitioning** splits a table by range (e.g. month). The planner **prunes** partitions the WHERE clause rules out, and dropping an old month is instant. It doesn't make indexed point lookups faster, and every query should filter on the partition key.

PostgreSQL 19 (Nov 2026) adds \`REPACK (CONCURRENTLY)\` for bloat and \`pg_plan_advice\` for plan stability.`,
    goals: ["Rank queries by total time with pg_stat_statements", "Explain why and how to pool connections", "Partition by month and confirm pruning in EXPLAIN"],
    pitfalls: ["Optimising the slowest query instead of the most expensive in total", "Session pooling with apps that hold connections idle", "Partition queries that don't filter on the key, or wrap it in a function"],
    widgets: ["statements", "partitions"],
    code: [{ label: "more.sql", lang: "sql", code: moreSql, path: "pg/more.sql" }],
    quiz: [
      { q: "Which column ranks queries by overall database cost?", options: ["mean_exec_time", "calls", "total_exec_time", "rows"], answer: 2, why: "Total = calls × mean. Try the sorting exercise." },
      { q: "WHERE date_trunc('month', created_at) = '2026-10-01' on a monthly-partitioned table…", options: ["Prunes to October", "Scans every partition", "Errors", "Uses only the default partition"], answer: 1, why: "Wrapping the key in a function hides the range from the planner." },
      { q: "Main reason for PgBouncer in transaction mode?", options: ["Caching results", "Many app connections share a few server connections", "Encryption", "Query rewriting"], answer: 1, why: "Postgres backends are processes; thousands of them waste memory and hurt throughput." },
    ],
    practice: ["Enable pg_stat_statements and list the top 5 by total_exec_time after running q.sql.", "Partition orders by month and compare plans for a one-month query.", "Read the PostgreSQL 19 release notes for REPACK and pg_plan_advice."],
    interview: [
      { q: "How do you find expensive queries and survive connection storms?", a: "Rank with pg_stat_statements by total_exec_time, not mean alone — a cheap query called millions of times often wins. Put PgBouncer (transaction pooling) in front so many app connections share few backends. Partition by range when time filters prune months; never wrap the partition key in a function or you scan every partition." },
    ],
    resources: [
      { label: "pg_stat_statements", href: `${PGDOCS}/pgstatstatements.html` },
      { label: "Table partitioning", href: `${PGDOCS}/ddl-partitioning.html` },
      { label: "PgBouncer features", href: "https://www.pgbouncer.org/features.html" },
      { label: "PostgreSQL 19 released", href: "https://postgresql.org/about/news/postgresql-19-released-3449" },
    ],
  },
  {
    id: "pg-14", track: "postgres", day: 0, minutes: 45,
    title: "pgvector: HNSW, filters, iterative scans",
    scenario: "RAG embeddings live in Postgres. Product wants tenant-scoped semantic search that still returns k neighbors and stays fast under FAQ QPS.",
    intro: `Agents that store vectors in Postgres use **pgvector**. Two index families matter:

- **HNSW** — graph ANN; usually the default for recall vs QPS (Supabase and others measured multi× QPS vs IVFFlat at similar recall).
- **IVFFlat** — cluster/lists + probes; more knobs, often slower for the same target recall.

**Filtered ANN** (e.g. \`WHERE tenant_id = $1\` then \`ORDER BY embedding <=> $2 LIMIT k\`) is where beginners get burned: a strict pre-filter or post-filter without **iterative index scans** under-returns — you ask for k and get far fewer (or zero) neighbors that survive the filter.

Treat vector search like any other plan: measure recall@k on a gold set, watch QPS, and keep the relational filter + ANN story explicit. The gym below has no live DB — it trains the judgment you need before reading the case studies on the Postgres subject page.`,
    goals: [
      "Choose HNSW vs IVFFlat for a FAQ-style workload",
      "Explain why filtered ANN under-returns without iterative scans",
      "Tie pgvector knobs back to EXPLAIN-style measurement habits",
    ],
    pitfalls: [
      "Shipping IVFFlat because a blog used it in 2023",
      "Assuming LIMIT k after a tenant filter still returns k semantic neighbors",
      "Skipping a frozen retrieval eval when changing ef_search / lists",
    ],
    sim: pgvectorGym,
    quiz: [
      {
        q: "Usual default ANN index in modern pgvector apps?",
        options: ["B-tree only", "HNSW", "BRIN", "Hash"],
        answer: 1,
        why: "HNSW is the common high-QPS / high-recall default.",
      },
      {
        q: "Tenant filter + ANN returns 2 of k rows. Likely cause?",
        options: ["Too much RAM", "Filtered ANN without iterative scans / bad filter strategy", "VACUUM FULL", "Wrong collation"],
        answer: 1,
        why: "Toggle “no iterative scans” in the gym.",
      },
      {
        q: "Before changing ef_search in prod you should…",
        options: ["Only watch Arena Elo", "Re-run a frozen recall@k set and measure QPS", "Drop the table", "Disable pooling"],
        answer: 1,
        why: "Same measurement loop as EXPLAIN — change one knob, re-measure.",
      },
    ],
    practice: [
      "Run plain vs filtered presets; enable “no iterative scans” and describe under-return.",
      "Force IVFFlat on the QPS preset and note the relative QPS story.",
      "Write one sentence linking this lesson to the HNSW and filtered-ANN case studies on the Postgres subject page.",
    ],
    interview: [
      {
        q: "How do you run semantic search with tenant isolation in Postgres?",
        a: "Store embeddings with pgvector, prefer HNSW for most ANN workloads, and design filtered ANN so tenant predicates don’t starve results — use iterative scans / correct filter strategies. I freeze a recall@k set and re-measure when changing index type or ef_search, just like any other plan change.",
      },
    ],
    resources: [
      { label: "pgvector", href: "https://github.com/pgvector/pgvector" },
      { label: "Supabase — HNSW indexes", href: "https://supabase.com/docs/guides/ai/vector-indexes/hnsw-indexes" },
      { label: "pgvector filtered search / iterative scans", href: "https://github.com/pgvector/pgvector#filtering" },
    ],
  },
];
