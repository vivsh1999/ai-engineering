/// <reference types="@cloudflare/workers-types" />
// Anonymous-auth + progress-sync API. Static assets are served by the assets binding;
// only /api/* reaches this Worker (see run_worker_first in wrangler.jsonc).

interface Env { DB: D1Database; ASSETS: Fetcher }

const MAX_BODY = 512 * 1024;       // bytes per request
const MAX_ITEMS_PER_PUSH = 200;
const MAX_VALUE = 64 * 1024;       // bytes per item (notes can be long)
const MAX_ITEMS_PER_USER = 2000;
const MAX_PULL = 1000;
const KEY_RE = /^(lesson:[\w.-]{1,80}|drill:\d{1,4}|meta:(startDate|theme|lastRoute))$/;

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

const b64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

async function sha256(s: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return b64url(new Uint8Array(d));
}

async function authUser(req: Request, env: Env): Promise<string | null> {
  const m = /^Bearer ([\w-]{20,128})$/.exec(req.headers.get("authorization") ?? "");
  if (!m) return null;
  const row = await env.DB.prepare("SELECT id FROM users WHERE token_hash = ?").bind(await sha256(m[1])).first<{ id: string }>();
  return row?.id ?? null;
}

async function readJson(req: Request): Promise<any | null> {
  const text = await req.text();
  if (text.length > MAX_BODY) return null;
  try { return JSON.parse(text); } catch { return null; }
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(req);

    try {
      // POST /api/auth/anonymous -> { userId, token }   (create a fresh anonymous identity)
      if (url.pathname === "/api/auth/anonymous" && req.method === "POST") {
        const id = crypto.randomUUID();
        const token = b64url(crypto.getRandomValues(new Uint8Array(32)));
        await env.DB.prepare("INSERT INTO users (id, token_hash, created_at) VALUES (?, ?, ?)")
          .bind(id, await sha256(token), Date.now()).run();
        return json({ userId: id, token });
      }

      // GET /api/auth/me -> validates a token (used when linking another device)
      if (url.pathname === "/api/auth/me" && req.method === "GET") {
        const uid = await authUser(req, env);
        return uid ? json({ userId: uid }) : json({ error: "invalid_token" }, 401);
      }

      // POST /api/sync { since, items:[{key,value,updatedAt}] } -> { items:[...], cursor }
      if (url.pathname === "/api/sync" && req.method === "POST") {
        const uid = await authUser(req, env);
        if (!uid) return json({ error: "unauthorized" }, 401);
        const body = await readJson(req);
        if (!body || !Array.isArray(body.items ?? [])) return json({ error: "bad_request" }, 400);
        const items: { key: string; value: unknown; updatedAt: number }[] = body.items ?? [];
        if (items.length > MAX_ITEMS_PER_PUSH) return json({ error: "too_many_items" }, 413);
        const since = Number.isFinite(body.since) ? Math.max(0, Math.floor(body.since)) : 0;
        const now = Date.now();

        const stmts: D1PreparedStatement[] = [];
        for (const it of items) {
          if (!KEY_RE.test(it.key) || !Number.isFinite(it.updatedAt)) return json({ error: "bad_item", key: it.key }, 400);
          const value = JSON.stringify(it.value ?? null);
          if (value.length > MAX_VALUE) return json({ error: "value_too_large", key: it.key }, 413);
          // Last-write-wins per item: only overwrite when the incoming edit is newer.
          stmts.push(env.DB.prepare(
            `INSERT INTO items (user_id, key, value, updated_at, server_ts) VALUES (?1, ?2, ?3, ?4, ?5)
             ON CONFLICT(user_id, key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at, server_ts = excluded.server_ts
             WHERE excluded.updated_at > items.updated_at`,
          ).bind(uid, it.key, value, Math.floor(it.updatedAt), now));
        }
        if (stmts.length) {
          const cnt = await env.DB.prepare("SELECT COUNT(*) AS n FROM items WHERE user_id = ?").bind(uid).first<{ n: number }>();
          if ((cnt?.n ?? 0) + stmts.length > MAX_ITEMS_PER_USER) return json({ error: "quota_exceeded" }, 413);
          await env.DB.batch(stmts);
        }

        // Pull everything changed since the cursor (>= so same-ms writes are never missed; apply is idempotent).
        const rows = await env.DB.prepare(
          "SELECT key, value, updated_at, server_ts FROM items WHERE user_id = ? AND server_ts >= ? ORDER BY server_ts LIMIT ?",
        ).bind(uid, since, MAX_PULL + 1).all<{ key: string; value: string; updated_at: number; server_ts: number }>();
        const more = rows.results.length > MAX_PULL;
        const out = rows.results.slice(0, MAX_PULL);
        // Never advance past rows we haven't returned (a concurrent write may land just behind `now`).
        const cursor = out.length ? out[out.length - 1].server_ts : since;
        return json({
          items: out.map((r) => ({ key: r.key, value: JSON.parse(r.value), updatedAt: r.updated_at })),
          cursor,
          more,
        });
      }

      // DELETE /api/account -> removes the user and all their data
      if (url.pathname === "/api/account" && req.method === "DELETE") {
        const uid = await authUser(req, env);
        if (!uid) return json({ error: "unauthorized" }, 401);
        await env.DB.batch([
          env.DB.prepare("DELETE FROM items WHERE user_id = ?").bind(uid),
          env.DB.prepare("DELETE FROM users WHERE id = ?").bind(uid),
        ]);
        return json({ ok: true });
      }

      return json({ error: "not_found" }, 404);
    } catch (e) {
      console.error(e);
      return json({ error: "server_error" }, 500);
    }
  },
};
