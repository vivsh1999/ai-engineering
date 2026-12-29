import { catalogLabelFor, lessonsForTrack, subjectById } from "../content";
import { guideFor } from "../content/guides";
import { blogsForSubject, MUST_CHECK, RESOURCES, type ResourceSubject } from "../content/resources";
import { computeProgressStats } from "../progressStats";
import { useProgress } from "../store";
import type { Track } from "../content/types";
import { CaseStudiesSection } from "./CaseStudies";
import { Md } from "./Md";

export function SubjectPage({ trackId, go }: { trackId: string; go: (id: string) => void }) {
  const subject = subjectById(trackId);
  const { progress } = useProgress();
  if (!subject || subject.id === "review") {
    return (
      <div className="card">
        <p>Unknown subject.</p>
        <button className="btn" onClick={() => go("home")}>Home</button>
      </div>
    );
  }

  const lessons = lessonsForTrack(subject.id as Track);
  const stats = computeProgressStats(progress);
  const lessonProg = stats.bySubject[subject.id]?.lessons ?? { done: 0, total: lessons.length, pct: 0 };
  const quizProg = stats.bySubject[subject.id]?.quiz ?? { done: 0, total: 0, pct: 0 };
  const doneIds = stats.doneIds;
  const done = lessonProg.done;
  const next = lessons.find((l) => !doneIds.has(l.id)) ?? lessons[0];
  const minutes = lessons.reduce((n, l) => n + l.minutes, 0);
  const guide = guideFor(subject.id as Track);
  const sid = subject.id as ResourceSubject;

  const blogs = blogsForSubject(sid).slice(0, 4);
  const related = (() => {
    const hints = subject.resourceHints.map((h) => h.toLowerCase());
    const pool = [...MUST_CHECK, ...RESOURCES.filter((r) => r.tier === "S" && r.kind !== "blog")];
    const seen = new Set(blogs.map((b) => b.url));
    const out = [];
    for (const r of pool) {
      if (seen.has(r.url)) continue;
      const hay = `${r.title} ${r.why} ${r.category}`.toLowerCase();
      if (hints.some((h) => hay.includes(h.toLowerCase()))) {
        seen.add(r.url);
        out.push(r);
      }
      if (out.length >= 4) break;
    }
    return out;
  })();

  return (
    <div className="subject-page">
      <header className="lesson-head" style={{ ["--track" as any]: subject.color }}>
        <div className="crumbs">
          <span className="track-dot" /> {catalogLabelFor(subject.id as Track)}
          {subject.elective && <span className="bay-stamp bay-stamp-open" style={{ marginLeft: 8 }}>Optional</span>}
          {subject.pathHint && <span className="muted small" style={{ marginLeft: 8 }}>{subject.pathHint}</span>}
        </div>
        <h1>{subject.label}</h1>
        <p className="scenario"><span>About</span>{subject.blurb}</p>
        <div className="lesson-stats">
          <span>{lessonProg.done}/{lessonProg.total} lessons</span>
          {quizProg.total > 0 && <span>quiz {quizProg.done}/{quizProg.total}</span>}
          <span>~{minutes} min</span>
          {next && <button className="btn btn-primary" onClick={() => go(next.id)}>{done ? "Continue" : "Start"}: {next.title} →</button>}
          <button className="btn" onClick={() => go("home")}>← Home</button>
        </div>
        <div className="meter meter-lg" style={{ marginTop: 12, maxWidth: 420 }}>
          <i style={{ width: `${lessonProg.pct}%`, background: subject.color }} />
        </div>
      </header>

      {guide && (
        <section className="card guide-card">
          <h2 className="subject-section-title"><span className="subject-step">1</span> In-app guide</h2>
          <p className="muted small">Read this here — lessons and gyms below are the primary path. Outside links are optional.</p>
          <Md text={guide} />
        </section>
      )}

      <section className="card">
        <h2 className="subject-section-title"><span className="subject-step">2</span> Lessons</h2>
        <ul className="subject-lessons">
          {lessons.map((l, i) => (
            <li key={l.id} className={doneIds.has(l.id) ? "done" : ""}>
              <button className="subject-lesson" onClick={() => go(l.id)}>
                <span className="nav-day">{doneIds.has(l.id) ? "✓" : String(i + 1).padStart(2, "0")}</span>
                <span className="subject-lesson-body">
                  <b>{l.title}</b>
                  <span className="muted small">{l.minutes} min · {l.scenario}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <CaseStudiesSection subject={sid} />

      {subject.id === "deploy" && (
        <CaseStudiesSection
          subject="observability"
          title="Observability case studies"
          blurb="Tracing and online monitors sit next to deploy. Read these after shipping lessons — portable OTel and the offline↔online eval loop."
        />
      )}

      {(blogs.length > 0 || related.length > 0) && (
        <section className="card further-reading">
          <h2>Dive deeper <span className="muted small">optional</span></h2>
          <p className="muted small">Outside links if you want more depth. Not required to finish this subject.</p>
          {blogs.length > 0 && (
            <>
              <h3 className="res-subhead">Developer blogs</h3>
              <ul className="res-list">
                {blogs.map((r) => (
                  <li key={r.url} className="res-row">
                    <div className="res-meta">
                      <span className="pill pill-info">blog</span>
                      <span className={`tier tier-${r.tier}`}>{r.tier}</span>
                    </div>
                    <a href={r.url} target="_blank" rel="noreferrer">{r.title}</a>
                    <p className="muted small">{r.why}</p>
                  </li>
                ))}
              </ul>
            </>
          )}
          {related.length > 0 && (
            <>
              <h3 className="res-subhead">Other shortlist</h3>
              <ul className="res-list">
                {related.map((r) => (
                  <li key={r.url} className="res-row">
                    <div className="res-meta">
                      <span className={`tier tier-${r.tier}`}>{r.tier}</span>
                      {r.must && <span className="pill pill-good">shortlist</span>}
                    </div>
                    <a href={r.url} target="_blank" rel="noreferrer">{r.title}</a>
                    <p className="muted small">{r.why}</p>
                  </li>
                ))}
              </ul>
            </>
          )}
          <button className="btn btn-ghost" onClick={() => go("resources")}>Browse full library →</button>
        </section>
      )}
    </div>
  );
}
