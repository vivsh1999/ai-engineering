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
  auth?: { userId: string; username: string; token: string };
  cursor: number;                 // server_ts high-water mark of what we've pulled
  ts: Record<string, number>;     // per-item last-modified (client clock) for LWW
  dirty: string[];                // item keys not yet pushed
  lastSynced?: number;
}

function loadMeta(): SyncMeta {
  try {
    const raw = localStorage.getItem(SYNC_KEY);
    if (raw) {
      const m: SyncMeta = { cursor: 0, ts: {}, dirty: [], ...JSON.parse(raw) };
      // Early builds auto-created nameless accounts; drop them so the learner picks a username (local data is kept).
      if (m.auth && !m.auth.username) { m.auth = undefined; m.cursor = 0; }
      return m;
    }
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
  if (meta.auth) scheduleSync(1500);
}

/* ---------------- sync engine ---------------- */

export type SyncState = "idle" | "syncing" | "synced" | "offline" | "error";
let syncState: SyncState = meta.auth && !navigator.onLine ? "offline" : "idle";
let syncError = "";
const SYNC_BATCH = 150;

function setSync(s: SyncState, err = "") { syncState = s; syncError = err; notify(); }

let timer: ReturnType<typeof setTimeout> | undefined;
let running = false;
let again = false;

function scheduleSync(delay = 0) {
  clearTimeout(timer);
  timer = setTimeout(() => { void syncNow({ silent: true }); }, delay);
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

let lastAttempt = 0;

/** Push pending edits and pull remote changes. No-op when signed out. `silent` = background check (no spinner if idle). */
export async function syncNow(opts?: { silent?: boolean }): Promise<void> {
  if (!meta.auth) return;
  if (running) { again = true; return; }
  if (!navigator.onLine) { setSync("offline"); return; }
  const quiet = Boolean(opts?.silent) && meta.dirty.length === 0;
  if (quiet && Date.now() - lastAttempt < 20_000) return; // throttle focus/online bursts
  lastAttempt = Date.now();
  running = true;
  if (!quiet) setSync("syncing");
  try {
    for (let guard = 0; guard < 50; guard++) {
      const cur = flatten(state);
      const batch = meta.dirty.slice(0, SYNC_BATCH).map((key) => ({
        key, value: cur.has(key) ? cur.get(key) : null, updatedAt: meta.ts[key] ?? Date.now(),
      }));
      const r = await api("/api/sync", { method: "POST", body: JSON.stringify({ since: meta.cursor, items: batch }) });
      if (r.status === 401) { // token revoked/unknown: sign out locally, keep progress
        meta.auth = undefined; meta.cursor = 0; persist();
        throw new Error("Signed out — please sign in again.");
      }
      if (!r.ok) throw new Error(`sync failed (${r.status})`);
      const res: { items: { key: string; value: unknown; updatedAt: number }[]; cursor: number; more: boolean } = await r.json();
      const sent = new Set(batch.filter((b) => meta.ts[b.key] === b.updatedAt).map((b) => b.key));
      meta.dirty = meta.dirty.filter((k) => !sent.has(k)); // edited-during-flight keys stay dirty
      mergeRemote(res.items);
      meta.cursor = res.cursor;
      meta.lastSynced = Date.now();
      persist();
      if (res.items.length) notify();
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

const AUTH_ERRORS: Record<string, string> = {
  invalid_username: "Use 3–24 characters: letters, numbers, - or _.",
  username_taken: "That username is taken. Pick another, or sign in if it's yours.",
  unknown_username: "No account with that username. Check the spelling, or create it.",
  rate_limited: "Too many attempts. Try again in a few minutes.",
};

async function authenticate(kind: "register" | "login", username: string): Promise<void> {
  if (!navigator.onLine) throw new Error("You're offline — connect to sign in.");
  let r: Response;
  try {
    r = await fetch(`/api/auth/${kind}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ username }) });
  } catch { throw new Error("Couldn't reach the server."); }
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(AUTH_ERRORS[body.error] ?? `Sign-in failed (${r.status}).`);
  meta.auth = { userId: body.userId, username: body.username, token: body.token };
  meta.cursor = 0;
  markAllDirty(); // upload what's on this device; remote items merge by last-write-wins
  persist();
  setSync("idle");
  await syncNow();
}

/** Create a new username and start syncing this device's progress to it. */
export const createAccount = (username: string) => authenticate("register", username);
/** Continue on this device with an existing username (merges with local progress). */
export const signIn = (username: string) => authenticate("login", username);

/** Stop syncing on this device. Progress stays on the device and in the cloud. */
export function signOut() {
  meta = { cursor: 0, ts: meta.ts, dirty: [] };
  persist();
  setSync("idle");
}

/** Delete this learner's cloud data and username. Local progress is kept. */
export async function deleteCloudData(): Promise<void> {
  if (meta.auth) {
    const r = await api("/api/account", { method: "DELETE" });
    if (!r.ok && r.status !== 401) throw new Error("Couldn't delete cloud data. Try again when online.");
  }
  signOut();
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
    username: meta.auth?.username,
    syncNow,
  };
}

if (typeof window !== "undefined") {
  // Nothing runs unless the learner is signed in; background checks are quiet when there's nothing pending.
  addEventListener("online", () => { if (meta.auth) void syncNow({ silent: true }); });
  addEventListener("offline", () => { if (meta.auth) setSync("offline"); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && meta.auth) void syncNow({ silent: true }); });
  if (meta.auth) scheduleSync(300);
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
