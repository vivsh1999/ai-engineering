/* Offline-first service worker.
 * The build injects PRECACHE (every emitted file) and VERSION, so the whole site works offline
 * after the first visit. Navigations fall back to the cached app shell (hash-routed SPA). */
const VERSION = "__VERSION__";
const PRECACHE = "__PRECACHE__";
const SHELL = `shell-${VERSION}`;
const RUNTIME = "runtime-v1"; // fonts + other cross-origin assets, kept across versions

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL);
    const urls = Array.isArray(PRECACHE) ? PRECACHE : [];
    // Individual failures must not abort install; the runtime handler will backfill.
    await Promise.all(urls.map((u) => cache.add(new Request(u, { cache: "reload" })).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("shell-") && k !== SHELL) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  if (url.origin === location.origin) {
    if (url.pathname.startsWith("/api/")) return; // sync API: app handles offline itself

    if (req.mode === "navigate") {
      // Network-first so deploys show up; fall back to the cached shell offline.
      event.respondWith((async () => {
        try {
          const fresh = await fetch(req);
          if (fresh.ok) (await caches.open(SHELL)).put("/index.html", fresh.clone());
          return fresh;
        } catch {
          const cache = await caches.open(SHELL);
          return (await cache.match("/index.html")) || (await cache.match("/")) || Response.error();
        }
      })());
      return;
    }

    // Static assets: cache-first (hashed filenames), backfill on miss.
    event.respondWith((async () => {
      const cache = await caches.open(SHELL);
      const hit = await cache.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res.ok) cache.put(req, res.clone());
        return res;
      } catch {
        return Response.error();
      }
    })());
    return;
  }

  // Cross-origin (Google Fonts): stale-while-revalidate.
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    event.respondWith((async () => {
      const cache = await caches.open(RUNTIME);
      const hit = await cache.match(req);
      const net = fetch(req).then((res) => { if (res.ok || res.type === "opaque") cache.put(req, res.clone()); return res; }).catch(() => undefined);
      return hit || (await net) || Response.error();
    })());
  }
});
