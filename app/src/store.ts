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
const empty: Progress = { lessons: {}, drill: {} };

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...empty, ...JSON.parse(raw) } : empty;
  } catch {
    return empty;
  }
}

let state: Progress = load();
const subs = new Set<() => void>();

function save(next: Progress) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode: keep in memory */ }
  subs.forEach((f) => f());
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
