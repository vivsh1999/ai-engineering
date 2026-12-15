import { CATALOG_GROUPS, TRACKS } from "../content";
import { useProgress } from "../store";
import { computeProgressStats } from "../progressStats";
import type { Track } from "../content/types";

function SubjectCard({
  trackId,
  stats,
  go,
}: {
  trackId: Track;
  stats: ReturnType<typeof computeProgressStats>;
  go: (id: string) => void;
}) {
  const t = TRACKS.find((x) => x.id === trackId);
  if (!t) return null;
  const lessons = stats.bySubject[t.id]?.lessons ?? { done: 0, total: 0, pct: 0 };
  const quiz = stats.bySubject[t.id]?.quiz ?? { done: 0, total: 0, pct: 0 };
  return (
    <button
      key={t.id}
      className="track-card"
      style={{ ["--track" as any]: t.color }}
      onClick={() => go(`subject/${t.id}`)}
    >
      <div className="track-days">{t.elective ? "elective" : `${lessons.total || "—"} lessons`}</div>
      <h3>{t.label}</h3>
      <p>{t.blurb}</p>
      <div className="meter meter-card"><i style={{ width: `${lessons.pct}%` }} /></div>
      <div className="small muted track-card-meta">
        <span>{lessons.done}/{lessons.total} lessons</span>
        {quiz.total > 0 && quiz.done > 0 && (
          <span> · quiz {quiz.done}/{quiz.total}</span>
        )}
        {t.pathHint ? ` · ${t.pathHint}` : ""}
        {t.elective ? " · opt-in" : ""}
      </div>
    </button>
  );
}

export function Home({ go }: { go: (id: string) => void }) {
  const { progress } = useProgress();
  const stats = computeProgressStats(progress);
  const nextLesson = stats.nextLesson;
  const subjectCount = TRACKS.filter((t) => t.id !== "review").length;

  return (
    <div className="home">
      <section className="hero">
        <div>
          <div className="eyebrow">AI Engineering</div>
          <h1>Choose what to learn</h1>
          <p>
            Subjects follow the agent lifecycle — Foundations through Ship, then Interfaces.
            Guides, lessons, and gyms live in-app; outside links stay optional.
          </p>
          <div className="hero-actions">
            {nextLesson && (
              <button className="btn btn-primary btn-lg" onClick={() => go(nextLesson.id)}>
                {stats.lessons.done ? "Continue" : "Start"}: {nextLesson.title} →
              </button>
            )}
            <button className="btn btn-lg" onClick={() => go("path")}>Guided path</button>
          </div>
          <div className="hero-progress">
            <div className="hero-progress-row">
              <span>Overall</span>
              <span className="mono">{stats.lessons.done}/{stats.lessons.total}</span>
            </div>
            <div className="meter meter-lg"><i style={{ width: `${stats.lessons.pct}%` }} /></div>
          </div>
          <div className="hero-meta">
            <span><b>{stats.lessons.done}</b>/{stats.lessons.total} lessons</span>
            <span><b>{stats.quiz.done}</b>/{stats.quiz.total} quiz</span>
            <span><b>{stats.drill.done}</b>/{stats.drill.total} drill</span>
            <span><b>{subjectCount}</b> subjects · {CATALOG_GROUPS.length} stages</span>
          </div>
        </div>
      </section>

      <section className="card how">
        <h2>How to learn here</h2>
        <div className="how-grid">
          <div><b>1. Pick a stage</b><span>Catalog mirrors Build → Test → Deploy — start at Foundations or jump in.</span></div>
          <div><b>2. Break the gym</b><span>One deliberate bug at a time — no API key.</span></div>
          <div><b>3. Run the code</b><span>Python and TypeScript that live in this repo.</span></div>
          <div><b>4. Dive deeper only if you want</b><span>Resource library is optional; guided path is optional too.</span></div>
        </div>
      </section>

      {CATALOG_GROUPS.map((g) => {
        const group = stats.byGroup.find((x) => x.id === g.id);
        const gf = group?.lessons ?? { done: 0, total: 0, pct: 0 };
        return (
          <section key={g.id} className="catalog-group" style={{ ["--track" as any]: g.color }}>
            <h2 className="home-section-title">
              {g.label}
              {gf.total > 0 ? (
                <span className="stage-progress mono muted small">{gf.done}/{gf.total}</span>
              ) : g.id === "assessment" ? (
                <span className="stage-progress mono muted small">{stats.drill.done}/{stats.drill.total}</span>
              ) : null}
              {g.id === "interfaces" || g.id === "ship" ? (
                <span className="muted small"> · includes opt-in electives</span>
              ) : null}
            </h2>
            {gf.total > 0 && (
              <div className="meter meter-stage" style={{ margin: "0 0 10px", maxWidth: 280 }}>
                <i style={{ width: `${gf.pct}%`, background: "var(--track)" }} />
              </div>
            )}
            <p className="catalog-group-blurb muted small">{g.blurb}</p>
            <div className="tracks">
              {g.subjectIds.map((id) =>
                id === "review" ? (
                  <button key={id} className="track-card" style={{ ["--track" as any]: "var(--c-rv)" }} onClick={() => go("review")}>
                    <div className="track-days">drill</div>
                    <h3>Interview drill</h3>
                    <p>Answer aloud in under two minutes</p>
                    <div className="meter meter-card"><i style={{ width: `${stats.drill.pct}%` }} /></div>
                    <div className="small muted">{stats.drill.done}/{stats.drill.total} nailed</div>
                  </button>
                ) : (
                  <SubjectCard key={id} trackId={id} stats={stats} go={go} />
                ),
              )}
            </div>
          </section>
        );
      })}

      <section className="card" style={{ marginTop: 28 }}>
        <h2>Want a sequence?</h2>
        <p className="muted">The guided path is optional — Foundations through interview drill in 16 days. Electives (Backend from MERN, MCP, voice, deploy, TypeScript) stay out of it.</p>
        <button className="btn btn-primary" onClick={() => go("path")}>Open guided path →</button>
      </section>
    </div>
  );
}
