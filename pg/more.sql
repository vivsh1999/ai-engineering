CREATE TABLE jobs (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, payload jsonb NOT NULL, done_at timestamptz, locked_at timestamptz);
INSERT INTO jobs (payload) SELECT '{}'::jsonb FROM generate_series(1,100);
CREATE INDEX jobs_open ON jobs (id) WHERE locked_at IS NULL AND done_at IS NULL;
UPDATE jobs SET locked_at = now()
WHERE id IN (SELECT id FROM jobs WHERE locked_at IS NULL AND done_at IS NULL
             ORDER BY id FOR UPDATE SKIP LOCKED LIMIT 10)
RETURNING id;
SET lock_timeout = '2s';
ALTER TABLE orders ADD COLUMN note text;
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
SELECT pg_stat_statements_reset();
SELECT count(*) FROM orders WHERE total > 4000;
SELECT calls, round(total_exec_time::numeric,1) AS total_ms, round(mean_exec_time::numeric,1) AS mean_ms, rows, left(query,60) AS query
FROM pg_stat_statements ORDER BY total_exec_time DESC LIMIT 5;
SELECT relname, n_live_tup, n_dead_tup, last_autovacuum FROM pg_stat_user_tables ORDER BY n_dead_tup DESC LIMIT 5;
SELECT pid, state, now() - xact_start AS xact_age, wait_event_type, pg_blocking_pids(pid) AS blocked_by, left(query,60) AS query
FROM pg_stat_activity WHERE state <> 'idle' ORDER BY xact_age DESC NULLS LAST;
SELECT indexrelname, idx_scan, pg_size_pretty(pg_relation_size(indexrelid)) FROM pg_stat_user_indexes WHERE relname='orders';
