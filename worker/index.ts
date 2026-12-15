/// <reference types="@cloudflare/workers-types" />
// Username sign-in + progress-sync API. Static assets are served by the assets binding;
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
  const row = await env.DB.prepare("SELECT user_id FROM tokens WHERE token_hash = ?").bind(await sha256(m[1])).first<{ user_id: string }>();
  return row?.user_id ?? null;
}

const normalizeUsername = (u: unknown): string | null => {
  if (typeof u !== "string") return null;
  const n = u.trim().toLowerCase();
  return /^[a-z0-9][a-z0-9_-]{2,23}$/.test(n) ? n : null;
};

/** Fixed-window limiter in D1: true while under `limit` hits per `windowMs` for this key. */
async function allow(env: Env, key: string, limit: number, windowMs: number): Promise<boolean> {
  const now = Date.now();
  const win = Math.floor(now / windowMs) * windowMs; // window start (ms), comparable across limiters
  const row = await env.DB.prepare(
    "INSERT INTO rate_limits (key, window, n) VALUES (?, ?, 1) ON CONFLICT(key, window) DO UPDATE SET n = n + 1 RETURNING n",
  ).bind(key, win).first<{ n: number }>();
  if (Math.random() < 0.02) await env.DB.prepare("DELETE FROM rate_limits WHERE window < ?").bind(now - 86_400_000).run();
  return (row?.n ?? 1) <= limit;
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
      // POST /api/auth/register { username } -> { userId, username, token }
      // POST /api/auth/login    { username } -> { userId, username, token }  (new token for this device)
      if ((url.pathname === "/api/auth/register" || url.pathname === "/api/auth/login") && req.method === "POST") {
        const register = url.pathname.endsWith("register");
        const ip = req.headers.get("cf-connecting-ip") ?? "unknown";
        if (!(await allow(env, `${register ? "reg" : "login"}:${ip}`, register ? 5 : 15, register ? 3600_000 : 600_000)))
          return json({ error: "rate_limited" }, 429);
        const body = await readJson(req);
        const username = normalizeUsername(body?.username);
        if (!username) return json({ error: "invalid_username" }, 400);
        const token = b64url(crypto.getRandomValues(new Uint8Array(32)));
        const now = Date.now();
        let id: string;
        if (register) {
          id = crypto.randomUUID();
          try {
            await env.DB.batch([
              env.DB.prepare("INSERT INTO users (id, token_hash, created_at, username) VALUES (?, ?, ?, ?)").bind(id, await sha256(token), now, username),
              env.DB.prepare("INSERT INTO tokens (token_hash, user_id, created_at) VALUES (?, ?, ?)").bind(await sha256(token), id, now),
            ]);
          } catch (e) {
            if (String(e).includes("UNIQUE")) return json({ error: "username_taken" }, 409);
            throw e;
          }
        } else {
          const u = await env.DB.prepare("SELECT id FROM users WHERE username = ? COLLATE NOCASE").bind(username).first<{ id: string }>();
          if (!u) return json({ error: "unknown_username" }, 404);
          id = u.id;
          await env.DB.prepare("INSERT INTO tokens (token_hash, user_id, created_at) VALUES (?, ?, ?)").bind(await sha256(token), id, now).run();
        }
        return json({ userId: id, username, token });
      }

      // GET /api/auth/me -> validates the device token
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
          env.DB.prepare("DELETE FROM tokens WHERE user_id = ?").bind(uid),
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
