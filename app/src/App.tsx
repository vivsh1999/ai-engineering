import { useEffect, useMemo, useState } from "react";
import { CATALOG_GROUPS, LESSONS, TRACKS, byId, catalogLabelFor, subjectById } from "./content";
import { useProgress } from "./store";
import { Home } from "./components/Home";
import { LessonPage } from "./components/LessonPage";
import { Resources } from "./components/Resources";
import { Review } from "./components/Review";
import { SubjectPage } from "./components/SubjectPage";
import { PathPage } from "./components/PathPage";
import { SyncPanel } from "./components/SyncPanel";
import { RESOURCE_COUNT } from "./content/resources";
import { computeProgressStats } from "./progressStats";

const routeFromHash = () => decodeURIComponent(location.hash.replace(/^#\/?/, "")) || "home";

export function App() {
  const [route, setRoute] = useState(routeFromHash());
  const [navOpen, setNavOpen] = useState(false);
  const [palette, setPalette] = useState(false);
  const { progress, update } = useProgress();

  useEffect(() => {
    const f = () => { setRoute(routeFromHash()); setNavOpen(false); };
    addEventListener("hashchange", f);
    return () => removeEventListener("hashchange", f);
  }, []);

  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((p) => !p); }
      if (e.key === "Escape") setPalette(false);
    };
    addEventListener("keydown", f);
    return () => removeEventListener("keydown", f);
  }, []);

  useEffect(() => {
    const t = progress.theme ?? "system";
    if (t === "system") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", t);
  }, [progress.theme]);

  useEffect(() => {
    const trackable =
      byId(route) ||
      /^subject\/[\w-]+$/.test(route) ||
      route === "review";
    if (!trackable || progress.lastRoute === route) return;
    update((p) => ({ ...p, lastRoute: route }));
  }, [route, progress.lastRoute, update]);

  useEffect(() => {
    if (!progress.lastRoute) return;
    const el = document.querySelector(".sidebar .nav-leftoff");
    el?.scrollIntoView({ block: "nearest" });
  }, [progress.lastRoute]);

  const go = (id: string) => { location.hash = `/${id}`; };
  const subjectMatch = route.match(/^subject\/([\w-]+)$/);
  const subjectId = subjectMatch?.[1];
  const lesson = byId(route);
  const done = (id: string) => progress.lessons[id]?.done;
  const visited = (id: string) => Boolean(progress.lessons[id]?.visited);
  const leftOff = progress.lastRoute;
  const theme = progress.theme ?? "system";
  const setTheme = (next: "light" | "dark" | "system") => update((p) => ({ ...p, theme: next }));
  const stats = useMemo(() => computeProgressStats(progress), [progress]);
  const resumeLabel = useMemo(() => {
    if (!leftOff) return null;
    if (leftOff === "review") return "Interview drill";
    const sub = leftOff.match(/^subject\/([\w-]+)$/);
    if (sub) return subjectById(sub[1])?.label ?? leftOff;
    return byId(leftOff)?.title ?? leftOff;
  }, [leftOff]);

  return (
    <div className="app">
      <aside className={`sidebar ${navOpen ? "open" : ""}`}>
        <button className="brand" onClick={() => go("home")}>
          <span className="logo">AE</span>
          <span><b>AI Engineering</b><small>Workshop · ADLC stages</small></span>
        </button>
        <button className="search-btn" onClick={() => setPalette(true)}>Search <kbd>⌘K</kbd></button>
        <nav>
          <div className="nav-track" style={{ ["--track" as any]: "var(--c-ops)" }}>
            <div className="nav-track-head"><span className="track-dot" />Hub</div>
            <button className={`nav-item ${route === "home" ? "active" : ""}`} onClick={() => go("home")}>Subjects</button>
            <button className={`nav-item ${route === "path" ? "active" : ""}`} onClick={() => go("path")}>Guided path</button>
            <button className={`nav-item ${route === "resources" ? "active" : ""}`} onClick={() => go("resources")}>{RESOURCE_COUNT} resources</button>
          </div>
          {CATALOG_GROUPS.map((g) => (
            <div key={g.id} className="nav-track" style={{ ["--track" as any]: g.color }}>
              <div className="nav-track-head">
                <span className="track-dot" />
                {g.label}
              </div>
              {g.subjectIds.map((tid) => {
                const t = subjectById(tid);
                if (!t) return null;
                if (t.id === "review") {
                  const reviewLessons = LESSONS.filter((l) => l.track === "review");
                  return (
                    <div key={t.id} className="nav-subject-block">
                      <button
                        className={`nav-item ${route === "review" ? "active" : ""} ${leftOff === "review" ? "nav-leftoff" : ""}`}
                        onClick={() => go("review")}
                      >
                        {leftOff === "review" && <span className="nav-pin" title="Left off here">▸</span>}
                        Interview drill
                        <small className="nav-lesson-count">{stats.drill.done}/{stats.drill.total}</small>
                      </button>
                      {reviewLessons.map((l) => {
                        const isLeft = leftOff === l.id;
                        const isDone = done(l.id);
                        const isVisited = visited(l.id);
                        return (
                          <button
                            key={l.id}
                            className={`nav-item nav-lesson ${route === l.id ? "active" : ""} ${isDone ? "done" : ""} ${isVisited && !isDone ? "visited" : ""} ${isLeft ? "nav-leftoff" : ""}`}
                            onClick={() => go(l.id)}
                          >
                            <span
                              className={`nav-check ${isDone ? "is-done" : isVisited ? "is-visited" : ""}`}
                              aria-hidden
                            >
                              {isDone ? "✓" : isLeft ? "▸" : isVisited ? "·" : ""}
                            </span>
                            {l.title}
                          </button>
                        );
                      })}
                    </div>
                  );
                }
                const onSubject = subjectId === t.id || LESSONS.some((l) => l.track === t.id && l.id === route);
                const sub = stats.bySubject[t.id]?.lessons ?? { done: 0, total: 0, pct: 0 };
                const complete = sub.total > 0 && sub.done === sub.total;
                const subjectLeftOff = leftOff === `subject/${t.id}`;
                return (
                  <div key={t.id} className="nav-subject-block">
                    <button
                      className={`nav-item nav-subject ${onSubject ? "active" : ""} ${complete ? "nav-complete" : ""} ${subjectLeftOff ? "nav-leftoff" : ""}`}
                      onClick={() => go(`subject/${t.id}`)}
                    >
                      <span className="nav-subject-main">
                        <span className="nav-subject-label">
                          {subjectLeftOff && <span className="nav-pin" title="Left off here">▸</span>}
                          {t.label}
                          {t.elective && <small className="nav-elective">opt</small>}
                        </span>
                        <span className="nav-subject-meter" aria-hidden>
                          <i style={{ width: `${sub.pct}%` }} />
                        </span>
                      </span>
                      <small className="nav-lesson-count">{sub.done}/{sub.total}</small>
                    </button>
                    {LESSONS.filter((l) => l.track === t.id).map((l) => {
                      const isLeft = leftOff === l.id;
                      const isDone = done(l.id);
                      const isVisited = visited(l.id);
                      return (
                        <button
                          key={l.id}
                          className={`nav-item nav-lesson ${route === l.id ? "active" : ""} ${isDone ? "done" : ""} ${isVisited && !isDone ? "visited" : ""} ${isLeft ? "nav-leftoff" : ""}`}
                          onClick={() => go(l.id)}
                        >
                          <span
                            className={`nav-check ${isDone ? "is-done" : isVisited ? "is-visited" : ""}`}
                            aria-hidden
                          >
                            {isDone ? "✓" : isLeft ? "▸" : isVisited ? "·" : ""}
                          </span>
                          {l.title}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="side-progress" tabIndex={0} aria-label="Progress details">
            <div className="side-progress-head">
              <span>Progress</span>
              <span className="side-progress-frac">{stats.lessons.done}/{stats.lessons.total}</span>
            </div>
            <div className="meter meter-lg"><i style={{ width: `${stats.lessons.pct}%` }} /></div>
            <div className="side-pop" role="group" aria-label="Progress breakdown">
              <div className="side-progress-meta">
                quiz {stats.quiz.done}/{stats.quiz.total}
                <span aria-hidden>·</span>
                drill {stats.drill.done}/{stats.drill.total}
              </div>
              <div className="side-stage-meters">
                {stats.byGroup.filter((g) => g.lessons.total > 0).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    className="side-stage"
                    style={{ ["--track" as any]: g.color }}
                    title={`${g.label}: ${g.lessons.done}/${g.lessons.total}`}
                    onClick={() => go(g.continueTo)}
                  >
                    <span className="side-stage-label">{g.label}</span>
                    <small className="side-stage-frac">{g.lessons.done}/{g.lessons.total}</small>
                    <span className="meter"><i style={{ width: `${g.lessons.pct}%` }} /></span>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="side-actions">
            {leftOff && resumeLabel && leftOff !== route ? (
              <button type="button" className="side-resume" onClick={() => go(leftOff)} title={`Resume: ${resumeLabel}`}>
                <span className="nav-pin" aria-hidden>▸</span>
                <span className="side-resume-title">{resumeLabel}</span>
              </button>
            ) : <span className="side-actions-spacer" />}
            <SyncPanel />
            <button
              type="button"
              className="icon-btn"
              onClick={() => setTheme(theme === "light" ? "system" : theme === "system" ? "dark" : "light")}
              title={`Theme: ${theme === "system" ? "auto" : theme} (click to change)`}
              aria-label={`Theme: ${theme === "system" ? "auto" : theme}. Click to change.`}
            >
              {theme === "light" ? (
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
              ) : theme === "dark" ? (
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" /></svg>
              )}
            </button>
          </div>
        </div>
      </aside>
      {navOpen && <div className="scrim" onClick={() => setNavOpen(false)} />}

      <main className="main">
        <div className="topbar">
          <button className="menu" onClick={() => setNavOpen(true)} aria-label="Open navigation">☰</button>
          <button className="brand-mini" onClick={() => go("home")}><b>AI Engineering</b></button>
          <button className="menu" onClick={() => setPalette(true)} aria-label="Search">⌕</button>
        </div>
        {route === "home" && <Home go={go} />}
        {route === "path" && <PathPage go={go} />}
        {route === "resources" && <Resources go={go} />}
        {route === "review" && <Review go={go} />}
        {subjectId && <SubjectPage trackId={subjectId} go={go} />}
        {lesson && <LessonPage lesson={lesson} go={go} />}
        {route !== "home" && route !== "path" && route !== "resources" && route !== "review" && !subjectId && !lesson && (
          <div className="card"><p>Page not found.</p><button className="btn" onClick={() => go("home")}>Home</button></div>
        )}
      </main>

      {palette && <Palette onClose={() => setPalette(false)} go={(id) => { setPalette(false); go(id); }} />}
    </div>
  );
}

type PaletteChunk = { kind: string; text: string };
type PaletteItem = {
  id: string;
  title: string;
  sub: string;
  hay: string;
  chunks: PaletteChunk[];
  snippet?: { kind: string; text: string } | null;
};

function stripSearchMd(s: string) {
  return s.replace(/[`*_#>\[\]()]/g, " ").replace(/\s+/g, " ").trim();
}

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Pull a short quote around the first query hit so results show *why* they matched. */
function matchSnippet(text: string, words: string[], radius = 48): string | null {
  if (!text || !words.length) return null;
  const lower = text.toLowerCase();
  let best = -1;
  let hitLen = 0;
  for (const w of words) {
    const i = lower.indexOf(w);
    if (i >= 0 && (best < 0 || i < best)) {
      best = i;
      hitLen = w.length;
    }
  }
  if (best < 0) return null;
  const start = Math.max(0, best - radius);
  const end = Math.min(text.length, best + hitLen + radius);
  let snip = text.slice(start, end).replace(/\s+/g, " ").trim();
  if (start > 0) snip = `…${snip}`;
  if (end < text.length) snip = `${snip}…`;
  return snip;
}

function snippetFor(chunks: PaletteChunk[], words: string[]): PaletteItem["snippet"] {
  if (!words.length) return null;
  // Prefer body fields over the title (title is already visible).
  const ordered = [
    ...chunks.filter((c) => c.kind !== "title"),
    ...chunks.filter((c) => c.kind === "title"),
  ];
  for (const c of ordered) {
    const text = stripSearchMd(c.text);
    if (!words.some((w) => text.toLowerCase().includes(w))) continue;
    const snip = matchSnippet(text, words);
    if (snip) return { kind: c.kind, text: snip };
  }
  return null;
}

function Highlight({ text, words }: { text: string; words: string[] }) {
  if (!words.length) return <>{text}</>;
  const re = new RegExp(`(${words.map(escapeRegExp).join("|")})`, "gi");
  const parts = text.split(re);
  return (
    <>
      {parts.map((p, i) =>
        words.some((w) => w.toLowerCase() === p.toLowerCase()) ? <mark key={i}>{p}</mark> : <span key={i}>{p}</span>,
      )}
    </>
  );
}

function Palette({ onClose, go }: { onClose: () => void; go: (id: string) => void }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const items = useMemo(() => {
    const all: PaletteItem[] = [
      ...TRACKS.filter((t) => t.id !== "review").map((t) => {
        const chunks: PaletteChunk[] = [
          { kind: "title", text: t.label },
          { kind: "blurb", text: t.blurb },
          { kind: "hints", text: t.resourceHints.join(" · ") },
        ];
        return {
          id: `subject/${t.id}`,
          title: t.label,
          sub: `${catalogLabelFor(t.id)}${t.elective ? " · elective" : ""}`,
          hay: chunks.map((c) => c.text).join(" ").toLowerCase(),
          chunks,
        };
      }),
      ...LESSONS.map((l) => {
        const chunks: PaletteChunk[] = [
          { kind: "title", text: l.title },
          { kind: "scenario", text: l.scenario },
          { kind: "intro", text: l.intro },
          { kind: "goals", text: l.goals.join(" · ") },
          { kind: "pitfalls", text: l.pitfalls.join(" · ") },
          ...(l.practice.length ? [{ kind: "practice", text: l.practice.join(" · ") }] : []),
          ...(l.interview?.length
            ? [{ kind: "interview", text: l.interview.map((x) => `${x.q} ${x.a}`).join(" · ") }]
            : []),
          ...(l.quiz.length
            ? [{ kind: "quiz", text: l.quiz.map((x) => `${x.q} ${x.options.join(" ")} ${x.why}`).join(" · ") }]
            : []),
        ];
        return {
          id: l.id,
          title: l.title,
          sub: `${catalogLabelFor(l.track)} · ${TRACKS.find((t) => t.id === l.track)?.label ?? l.track}`,
          hay: chunks.map((c) => c.text).join(" ").toLowerCase(),
          chunks,
        };
      }),
      {
        id: "path",
        title: "Guided path",
        sub: "Optional 16-day sequence",
        hay: "guided path schedule 16 day roadmap",
        chunks: [{ kind: "blurb", text: "Optional 16-day guided path schedule and roadmap" }],
      },
      {
        id: "resources",
        title: `${RESOURCE_COUNT} resources`,
        sub: "Curated library",
        hay: "resources library catalog evals owasp rag langgraph courses",
        chunks: [{ kind: "blurb", text: "Curated library: evals, OWASP, RAG, LangGraph, courses" }],
      },
      {
        id: "review",
        title: "Interview drill",
        sub: "Answer aloud",
        hay: "interview drill review questions",
        chunks: [{ kind: "blurb", text: "Interview drill — answer aloud" }],
      },
      {
        id: "home",
        title: "Subjects home",
        sub: "Catalog",
        hay: "home subjects catalog overview progress",
        chunks: [{ kind: "blurb", text: "Subjects catalog overview and progress" }],
      },
    ];
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const matched = words.length ? all.filter((i) => words.every((w) => i.hay.includes(w))) : all;
    return matched.map((i) => ({
      ...i,
      snippet: words.length ? snippetFor(i.chunks, words) : null,
    }));
  }, [q]);
  const words = useMemo(() => q.toLowerCase().split(/\s+/).filter(Boolean), [q]);
  useEffect(() => setSel(0), [q]);
  return (
    <div className="palette-scrim" onClick={onClose}>
      <div className="palette" onClick={(e) => e.stopPropagation()}>
        <input autoFocus placeholder="Search: MCP, interrupt, keyset, evals…" value={q} onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(items.length - 1, s + 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
            if (e.key === "Enter" && items[sel]) go(items[sel].id);
          }} />
        <ul>
          {items.slice(0, 12).map((i, k) => (
            <li key={i.id} className={k === sel ? "sel" : ""} onMouseEnter={() => setSel(k)} onClick={() => go(i.id)}>
              <b>{i.title}</b>
              <small>{i.id} · {i.sub}</small>
              {i.snippet && (
                <span className="palette-snip">
                  <em>{i.snippet.kind}</em>
                  <Highlight text={i.snippet.text} words={words} />
                </span>
              )}
            </li>
          ))}
          {items.length === 0 && <li className="muted">No matches</li>}
        </ul>
      </div>
    </div>
  );
}
