SET max_parallel_workers_per_gather = 0;
SELECT created_at AS c, id AS i FROM orders WHERE tenant_id=42 ORDER BY created_at DESC, id DESC OFFSET 7999 LIMIT 1 \gset
EXPLAIN (ANALYZE, BUFFERS) SELECT id,total FROM orders WHERE tenant_id = 42 AND (created_at, id) < (:'c', :i) ORDER BY created_at DESC, id DESC LIMIT 20;
