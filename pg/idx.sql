CREATE INDEX CONCURRENTLY orders_tenant_created ON orders (tenant_id, created_at DESC, id DESC);
CREATE INDEX CONCURRENTLY orders_pending ON orders (created_at) WHERE status = 'pending';
CREATE INDEX CONCURRENTLY orders_email_lower ON orders (lower(email));
CREATE INDEX CONCURRENTLY orders_meta ON orders USING gin (meta jsonb_path_ops);
ANALYZE orders;
