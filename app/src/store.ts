import { useCallback, useEffect, useState } from "react";

export interface LessonProgress {
  done?: boolean;
  quiz?: Record<number, number>;
  tasks?: Record<number, boolean>;
  notes?: string;
  visited?: boolean;
}

export interface Progress {
  startDate?: string;
  lessons: Record<string, LessonProgress>;
  drill: Record<number, { rating?: "nailed" | "shaky" | "missed"; notes?: string }>;
  theme?: "light" | "dark" | "system";
  /** Last learning surface visited — lesson id, `subject/…`, or `review`. */
  lastRoute?: string;
}

const KEY = "jobprep2026.progress.v1";
const SYNC_KEY = "jobprep2026.sync.v1";
const empty: Progress = { lessons: {}, drill: {} };

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...empty, ...JSON.parse(raw) } : empty;
  } catch {
    return empty;
  }
}

/* ---------------- sync bookkeeping (persisted) ---------------- */

interface SyncMeta {
  auth?: { userId: string; token: string };
  cursor: number;                 // server_ts high-water mark of what we've pulled
  ts: Record<string, number>;     // per-item last-modified (client clock) for LWW
  dirty: string[];                // item keys not yet pushed
  lastSynced?: number;
}

function loadMeta(): SyncMeta {
  try {
    const raw = localStorage.getItem(SYNC_KEY);
    if (raw) return { cursor: 0, ts: {}, dirty: [], ...JSON.parse(raw) };
  } catch { /* ignore */ }
  return { cursor: 0, ts: {}, dirty: [] };
}

let state: Progress = load();
let meta: SyncMeta = loadMeta();
const subs = new Set<() => void>();
const notify = () => subs.forEach((f) => f());

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    localStorage.setItem(SYNC_KEY, JSON.stringify(meta));
  } catch { /* private mode: keep in memory */ }
}

/** Flatten progress into independently-syncable items. */
function flatten(p: Progress): Map<string, unknown> {
  const m = new Map<string, unknown>();
  for (const [id, v] of Object.entries(p.lessons ?? {})) m.set(`lesson:${id}`, v);
  for (const [n, v] of Object.entries(p.drill ?? {})) m.set(`drill:${n}`, v);
  if (p.startDate !== undefined) m.set("meta:startDate", p.startDate);
  if (p.theme !== undefined) m.set("meta:theme", p.theme);
  if (p.lastRoute !== undefined) m.set("meta:lastRoute", p.lastRoute);
  return m;
}

function applyItem(p: Progress, key: string, value: unknown): Progress {
  const [kind, rest] = [key.slice(0, key.indexOf(":")), key.slice(key.indexOf(":") + 1)];
  if (kind === "lesson") {
    const lessons = { ...p.lessons };
    if (value == null) delete lessons[rest]; else lessons[rest] = value as LessonProgress;
    return { ...p, lessons };
  }
  if (kind === "drill") {
    const drill = { ...p.drill };
    if (value == null) delete drill[Number(rest)]; else drill[Number(rest)] = value as Progress["drill"][number];
    return { ...p, drill };
  }
  const next = { ...p } as Record<string, unknown>;
  if (value == null) delete next[rest]; else next[rest] = value;
  return next as unknown as Progress;
}

function save(next: Progress) {
  const prev = flatten(state);
  const cur = flatten(next);
  const now = Date.now();
  const dirty = new Set(meta.dirty);
  for (const [k, v] of cur) {
    if (!prev.has(k) || JSON.stringify(prev.get(k)) !== JSON.stringify(v)) { meta.ts[k] = now; dirty.add(k); }
  }
  for (const k of prev.keys()) if (!cur.has(k)) { meta.ts[k] = now; dirty.add(k); } // tombstone
  meta.dirty = [...dirty];
  state = next;
  persist();
  notify();
  scheduleSync(1500);
}

/* ---------------- sync engine ---------------- */

export type SyncState = "idle" | "syncing" | "synced" | "offline" | "error";
let syncState: SyncState = navigator.onLine ? "idle" : "offline";
let syncError = "";
const SYNC_BATCH = 150;

function setSync(s: SyncState, err = "") { syncState = s; syncError = err; notify(); }

let timer: ReturnType<typeof setTimeout> | undefined;
let running = false;
let again = false;

function scheduleSync(delay = 0) {
  clearTimeout(timer);
  timer = setTimeout(() => { void syncNow(); }, delay);
}

async function api(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  if (meta.auth) headers.set("authorization", `Bearer ${meta.auth.token}`);
  if (init.body) headers.set("content-type", "application/json");
  return fetch(path, { ...init, headers });
}

function markAllDirty() {
  const keys = flatten(state).keys();
  const dirty = new Set(meta.dirty);
  for (const k of keys) { if (meta.ts[k] === undefined) meta.ts[k] = 1; dirty.add(k); }
  meta.dirty = [...dirty];
}

async function ensureAuth(): Promise<boolean> {
  if (meta.auth) return true;
  const r = await api("/api/auth/anonymous", { method: "POST" });
  if (!r.ok) throw new Error(`sign-in failed (${r.status})`);
  meta.auth = await r.json();
  meta.cursor = 0;
  markAllDirty(); // first sign-in: upload everything learned so far
  persist();
  return true;
}

function mergeRemote(items: { key: string; value: unknown; updatedAt: number }[]) {
  let next = state;
  for (const it of items) {
    if (it.updatedAt <= (meta.ts[it.key] ?? 0)) continue; // local is same or newer
    next = applyItem(next, it.key, it.value);
    meta.ts[it.key] = it.updatedAt;
    meta.dirty = meta.dirty.filter((k) => k !== it.key);
  }
  state = next;
}

export async function syncNow(): Promise<void> {
  if (running) { again = true; return; }
  if (!navigator.onLine) { setSync("offline"); return; }
  running = true;
  setSync("syncing");
  try {
    await ensureAuth();
    for (let guard = 0; guard < 50; guard++) {
      const cur = flatten(state);
      const batch = meta.dirty.slice(0, SYNC_BATCH).map((key) => ({
        key, value: cur.has(key) ? cur.get(key) : null, updatedAt: meta.ts[key] ?? Date.now(),
      }));
      const r = await api("/api/sync", { method: "POST", body: JSON.stringify({ since: meta.cursor, items: batch }) });
      if (r.status === 401) { // identity no longer known to the server: start over, keep local data
        meta.auth = undefined; meta.cursor = 0; persist();
        throw new Error("session expired — will re-register");
      }
      if (!r.ok) throw new Error(`sync failed (${r.status})`);
      const res: { items: { key: string; value: unknown; updatedAt: number }[]; cursor: number; more: boolean } = await r.json();
      const sent = new Set(batch.filter((b) => meta.ts[b.key] === b.updatedAt).map((b) => b.key));
      meta.dirty = meta.dirty.filter((k) => !sent.has(k)); // edited-during-flight keys stay dirty
      mergeRemote(res.items);
      meta.cursor = res.cursor;
      meta.lastSynced = Date.now();
      persist();
      notify();
      if (!res.more && meta.dirty.length === 0) break;
    }
    setSync("synced");
  } catch (e) {
    setSync(navigator.onLine ? "error" : "offline", e instanceof Error ? e.message : String(e));
  } finally {
    running = false;
    if (again) { again = false; scheduleSync(500); }
  }
}

/** Use a sync code from another device: adopt that identity and merge both histories. */
export async function linkWithCode(code: string): Promise<void> {
  const token = code.trim();
  const r = await fetch("/api/auth/me", { headers: { authorization: `Bearer ${token}` } });
  if (!r.ok) throw new Error(r.status === 401 ? "That sync code isn't valid." : "Couldn't reach the server.");
  const { userId } = await r.json();
  meta.auth = { userId, token };
  meta.cursor = 0;
  markAllDirty();
  persist();
  notify();
  await syncNow();
}

/** Delete this learner's cloud data and forget the identity. Local progress is kept. */
export async function deleteCloudData(): Promise<void> {
  if (meta.auth) {
    const r = await api("/api/account", { method: "DELETE" });
    if (!r.ok && r.status !== 401) throw new Error("Couldn't delete cloud data. Try again when online.");
  }
  meta = { cursor: 0, ts: meta.ts, dirty: [] };
  persist();
  setSync("idle");
}

export function useSyncStatus() {
  const [, tick] = useState(0);
  useEffect(() => {
    const f = () => tick((n) => n + 1);
    subs.add(f);
    return () => { subs.delete(f); };
  }, []);
  return {
    state: syncState, error: syncError,
    pending: meta.dirty.length, lastSynced: meta.lastSynced,
    userId: meta.auth?.userId, code: meta.auth?.token,
    syncNow,
  };
}

if (typeof window !== "undefined") {
  addEventListener("online", () => scheduleSync(0));
  addEventListener("offline", () => setSync("offline"));
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") scheduleSync(0); });
  setInterval(() => { if (document.visibilityState === "visible") void syncNow(); }, 60_000);
  scheduleSync(300);
}

export function useProgress() {
  const [, tick] = useState(0);
  useEffect(() => {
    const f = () => tick((n) => n + 1);
    subs.add(f);
    return () => { subs.delete(f); };
  }, []);
  const update = useCallback((fn: (p: Progress) => Progress) => save(fn(state)), []);
  const lesson = useCallback((id: string): LessonProgress => state.lessons[id] ?? {}, []);
  const setLesson = useCallback((id: string, patch: Partial<LessonProgress>) =>
    save({ ...state, lessons: { ...state.lessons, [id]: { ...state.lessons[id], ...patch } } }), []);
  return { progress: state, update, lesson, setLesson };
}

export function exportProgress(): string {
  return JSON.stringify(state, null, 2);
}

export function importProgress(json: string) {
  save({ ...empty, ...JSON.parse(json) });
}

/** Which plan day is today, given a start date (1-based, clamped to 1..21). */
export function todayDay(start?: string): number | null {
  if (!start) return null;
  const s = new Date(start + "T00:00:00");
  const now = new Date();
  const d = Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() - s.getTime()) / 86400000) + 1;
  return Math.min(21, Math.max(1, d));
}
