DROP TABLE IF EXISTS orders, jobs;
CREATE TABLE orders (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tenant_id   int         NOT NULL,
  email       text        NOT NULL,
  status      text        NOT NULL,
  total       numeric(10,2) NOT NULL,
  meta        jsonb       NOT NULL,
  created_at  timestamptz NOT NULL
);
SELECT setseed(0.42);
INSERT INTO orders (tenant_id, email, status, total, meta, created_at)
SELECT 1 + (random()*199)::int,
       'User' || g || '@example.com',
       CASE WHEN g % 200 = 0 THEN 'pending' ELSE 'paid' END,
       (random()*5000)::numeric(10,2),
       jsonb_build_object('channel', CASE WHEN g % 500 = 0 THEN 'partner' ELSE 'web' END),
       timestamptz '2026-12-01' - random() * interval '365 days'
FROM generate_series(1, 2000000) g;
VACUUM ANALYZE orders;
