import { useEffect, useRef } from "react";
import type { Lesson } from "../content/types";
import { LESSONS, TRACKS } from "../content";
import { useProgress } from "../store";
import { GraphSim } from "./GraphSim";
import { CodeTabs } from "./Code";
import { Inline, Md } from "./Md";
import { PlanLab } from "../pg/PlanLab";
import { BloatSim, IndexCost, KeysetViz, LockSim, PartitionViz, SkipLockedSim, StatStatements } from "../pg/Widgets";

const WIDGETS: Record<string, { title: string; el: () => JSX.Element }> = {
  planlab: { title: "Plan lab: predict the fix, then read the real plan", el: () => <PlanLab /> },
  "index-cost": { title: "What the indexes cost (measured sizes)", el: () => <IndexCost /> },
  keyset: { title: "OFFSET vs keyset", el: () => <KeysetViz /> },
  locks: { title: "The lock queue: how a migration takes the site down", el: () => <LockSim /> },
  bloat: { title: "MVCC: dead tuples and the long transaction", el: () => <BloatSim /> },
  skiplocked: { title: "Job queue: FOR UPDATE vs SKIP LOCKED", el: () => <SkipLockedSim /> },
  partitions: { title: "Partition pruning", el: () => <PartitionViz /> },
  statements: { title: "pg_stat_statements: what to fix first", el: () => <StatStatements /> },
};

const REPO_URL = "https://github.com/vivsh1999/ai-engineering";
const REPO_PATH = /\b(agents|examples|pg|ci)\/|\.sql\b/;

/** Says where the files named in code tabs and practice tasks come from. */
function RepoNote() {
  return (
    <p className="muted small repo-note">
      File names here refer to the course’s public code: <a href={REPO_URL} target="_blank" rel="noreferrer">vivsh1999/ai-engineering</a>.
      Clone it to run them: <code>git clone {REPO_URL}.git</code>. The simulator and quiz need no setup.
    </p>
  );
}

export function LessonPage({ lesson, go }: { lesson: Lesson; go: (id: string) => void }) {
  const { lesson: get, setLesson } = useProgress();
  const p = get(lesson.id);
  const track = TRACKS.find((t) => t.id === lesson.track)!;
  const idx = LESSONS.findIndex((l) => l.id === lesson.id);
  const prev = LESSONS[idx - 1], next = LESSONS[idx + 1];
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    top.current?.scrollIntoView({ block: "start" });
    setLesson(lesson.id, { visited: true });
  }, [lesson.id]);

  const widgets = lesson.widgets ?? (lesson.widget ? [lesson.widget] : []);
  const quizScore = lesson.quiz.filter((q, i) => p.quiz?.[i] === q.answer).length;
  const tasksDone = lesson.practice.filter((_, i) => p.tasks?.[i]).length;
  const sections = [
    ["concept", "Concept"],
    ...(lesson.sim ? [["simulate", "Simulate"]] : []),
    ...(widgets.length ? [["lab", "Lab"]] : []),
    ...(lesson.code ? [["code", "Code"]] : []),
    ["check", "Check"],
    ["practice", "Practice"],
    ...(lesson.interview ? [["interview", "Interview"]] : []),
    ["read", "Further"],
  ];

  return (
    <article className="lesson" ref={top}>
      <header className="lesson-head" style={{ ["--track" as any]: track.color }}>
        <div className="crumbs">
          <span className="track-dot" /> {track.label}
          {track.elective ? <span className="bay-stamp bay-stamp-open" style={{ marginLeft: 4 }}>Optional</span> : null}
          {lesson.dayLabel ? ` · ${lesson.dayLabel}` : lesson.day > 0 ? ` · Day ${lesson.day}` : ""}
          {" · "}~{lesson.minutes} min
          <button className="btn btn-ghost small" style={{ marginLeft: 8 }} onClick={() => go(`subject/${lesson.track}`)}>Subject hub</button>
        </div>
        <h1>{lesson.title}</h1>
        <p className="scenario"><span>Scenario</span><span className="scenario-text"><Inline text={lesson.scenario} /></span></p>
        <div className="lesson-stats">
          <span>Quiz {quizScore}/{lesson.quiz.length}</span>
          <span>Practice {tasksDone}/{lesson.practice.length}</span>
          <button className={`btn ${p.done ? "btn-good" : "btn-primary"}`} onClick={() => setLesson(lesson.id, { done: !p.done })}>
            {p.done ? "✓ Done" : "Mark done"}
          </button>
        </div>
        <nav className="jump">
          {sections.map(([id, label]) => <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); }}>{label}</a>)}
        </nav>
      </header>

      <section id="concept" className="card">
        <h2><span className="isee">Introduce</span> What and why</h2>
        <Md text={lesson.intro} />
        <div className="two-col">
          <div>
            <h3><span className="isee">Signpost</span> You're done when you can</h3>
            <ul className="goals">{lesson.goals.map((g) => <li key={g}><Inline text={g} /></li>)}</ul>
          </div>
          <div>
            <h3>Pitfalls</h3>
            <ul className="pitfalls">{lesson.pitfalls.map((g) => <li key={g}><Inline text={g} /></li>)}</ul>
          </div>
        </div>
      </section>

      {lesson.sim && (
        <section id="simulate" className="card card-wide">
          <h2><span className="isee">Enable</span> Simulator</h2>
          <p className="muted small">A faithful model of LangGraph's behaviour that runs in your browser: no API key, every run repeatable. The real, runnable code is in the next section.</p>
          <GraphSim key={lesson.id} sim={lesson.sim} simKey={lesson.id} />
        </section>
      )}

      {widgets.length > 0 && (
        <section id="lab" className="card card-wide">
          <h2><span className="isee">Enable</span> Lab</h2>
          {widgets.map((w) => (
            <div key={w} className="widget-block">
              <h3>{WIDGETS[w!].title}</h3>
              {WIDGETS[w!].el()}
            </div>
          ))}
        </section>
      )}

      {lesson.code && (
        <section id="code" className="card card-wide">
          <h2><span className="isee">Enable</span> Runnable code</h2>
          <RepoNote />
          <CodeTabs files={lesson.code} />
        </section>
      )}

      <section id="check" className="card">
        <h2><span className="isee">Evaluate</span> Check yourself</h2>
        {lesson.quiz.map((q, i) => {
          const chosen = p.quiz?.[i];
          return (
            <div key={i} className="quiz">
              <div className="quiz-q">{i + 1}. <Inline text={q.q} /></div>
              <div className="quiz-opts">
                {q.options.map((o, j) => {
                  const state = chosen === undefined ? "" : j === q.answer ? "right" : j === chosen ? "wrong" : "dim";
                  return (
                    <button key={j} className={`quiz-opt ${state}`} onClick={() => setLesson(lesson.id, { quiz: { ...p.quiz, [i]: j } })}>
                      <Inline text={o} terms={false} />
                    </button>
                  );
                })}
              </div>
              {chosen !== undefined && <div className={`quiz-why ${chosen === q.answer ? "ok" : "bad"}`}>{chosen === q.answer ? "Correct. " : "Not quite. "}<Inline text={q.why} /></div>}
            </div>
          );
        })}
        {p.quiz && Object.keys(p.quiz).length > 0 && <button className="btn btn-ghost small" onClick={() => setLesson(lesson.id, { quiz: {} })}>Reset quiz</button>}
      </section>

      <section id="practice" className="card">
        <h2><span className="isee">Enable</span> Practice</h2>
        {[...lesson.practice, lesson.stretch ?? ""].some((t) => REPO_PATH.test(t)) && <RepoNote />}
        <ul className="tasks">
          {lesson.practice.map((t, i) => (
            <li key={i}>
              <label>
                <input type="checkbox" checked={Boolean(p.tasks?.[i])} onChange={(e) => setLesson(lesson.id, { tasks: { ...p.tasks, [i]: e.target.checked } })} />
                <span><Inline text={t} /></span>
              </label>
            </li>
          ))}
        </ul>
        {lesson.stretch && <div className="stretch"><b>Stretch</b> <Inline text={lesson.stretch} /></div>}
        <h3>Your notes</h3>
        <textarea className="notes" placeholder="What surprised you? What would you say in an interview?" value={p.notes ?? ""} onChange={(e) => setLesson(lesson.id, { notes: e.target.value })} rows={4} />
      </section>

      {lesson.interview && (
        <section id="interview" className="card">
          <h2>Interview angle</h2>
          {lesson.interview.map((x) => (
            <details key={x.q} className="iv">
              <summary>“{x.q}”</summary>
              <p><Inline text={x.a} /></p>
              <p className="muted small">Say it in your own words, with numbers from your own lab runs.</p>
            </details>
          ))}
        </section>
      )}

      <section id="read" className="card further-reading">
        <h2>Dive deeper <span className="muted small">optional</span></h2>
        <p className="muted small">Outside reading if you want more depth. The intro, gym, quiz, and practice above are enough to finish this lesson.</p>
        <ul className="links">
          {lesson.resources.map((r) => <li key={r.href}><a href={r.href} target="_blank" rel="noreferrer">{r.label}</a> <span className="muted small">{new URL(r.href).hostname}</span></li>)}
        </ul>
        <button className="btn btn-ghost" onClick={() => go("resources")}>Open resource library →</button>
      </section>

      <footer className="pager">
        {prev ? <button className="btn" onClick={() => go(prev.id)}>← {prev.title}</button> : <span />}
        {next ? <button className="btn btn-primary" onClick={() => { if (!p.done) setLesson(lesson.id, { done: true }); go(next.id); }}>{p.done ? "" : "Done & "}next: {next.title} →</button> : <button className="btn btn-primary" onClick={() => { if (!p.done) setLesson(lesson.id, { done: true }); go("review"); }}>{p.done ? "" : "Done & "}Interview drill →</button>}
      </footer>
    </article>
  );
}
