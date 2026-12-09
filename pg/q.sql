SET max_parallel_workers_per_gather = 0;
\echo Q1
EXPLAIN (ANALYZE, BUFFERS) SELECT id,total,created_at FROM orders WHERE tenant_id = 42 ORDER BY created_at DESC LIMIT 20;
\echo Q2
EXPLAIN (ANALYZE, BUFFERS) SELECT id FROM orders WHERE status = 'pending' ORDER BY created_at LIMIT 100;
\echo Q3
EXPLAIN (ANALYZE, BUFFERS) SELECT id FROM orders WHERE lower(email) = 'user1234567@example.com';
\echo Q4
EXPLAIN (ANALYZE, BUFFERS) SELECT id,total FROM orders WHERE tenant_id = 42 ORDER BY created_at DESC, id DESC OFFSET 8000 LIMIT 20;
\echo Q5
EXPLAIN (ANALYZE, BUFFERS) SELECT count(*) FROM orders WHERE meta @> '{"channel":"partner"}';
