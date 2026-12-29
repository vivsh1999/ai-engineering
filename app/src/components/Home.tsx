import { CATALOG_GROUPS, TRACKS } from "../content";
import { useProgress } from "../store";
import { computeProgressStats } from "../progressStats";
import type { Track } from "../content/types";

function lessonCountLabel(n: number) {
  return n === 1 ? "1 lesson" : `${n || "—"} lessons`;
}

function bayStatus(done: number, total: number, isNextSubject: boolean): { label: string; className: string } {
  if (total > 0 && done >= total) return { label: "Done", className: "bay-stamp bay-stamp-done" };
  if (done > 0 && done < total) return { label: "Left off", className: "bay-stamp bay-stamp-left" };
  if (isNextSubject) return { label: "Next", className: "bay-stamp bay-stamp-next" };
  return { label: "Open", className: "bay-stamp bay-stamp-open" };
}

function SubjectCard({
  trackId,
  stats,
  go,
  nextTrackId,
}: {
  trackId: Track;
  stats: ReturnType<typeof computeProgressStats>;
  go: (id: string) => void;
  nextTrackId?: string;
}) {
  const t = TRACKS.find((x) => x.id === trackId);
  if (!t) return null;
  const lessons = stats.bySubject[t.id]?.lessons ?? { done: 0, total: 0, pct: 0 };
  const stamp = bayStatus(lessons.done, lessons.total, nextTrackId === t.id);
  return (
    <button
      key={t.id}
      className={`track-card${t.elective ? " track-card-elective" : ""}`}
      style={{ ["--track" as any]: t.color }}
      onClick={() => go(`subject/${t.id}`)}
    >
      <div className="track-card-head">
        <div className="track-days">{t.elective ? "optional" : lessonCountLabel(lessons.total)}</div>
        <span className={stamp.className}>{stamp.label}</span>
      </div>
      <h3>{t.label}</h3>
      <p>{t.blurb}</p>
      <div className="meter meter-card"><i style={{ width: `${lessons.pct}%` }} /></div>
      <div className="small muted track-card-meta">
        <span>{lessons.done}/{lessons.total} complete</span>
      </div>
    </button>
  );
}

const ELECTIVE_GROUP_IDS = new Set(["backend", "ship", "interfaces"]);

export function Home({ go }: { go: (id: string) => void }) {
  const { progress } = useProgress();
  const stats = computeProgressStats(progress);
  const nextLesson = stats.nextLesson;
  const nextTrackId = nextLesson?.track;
  const coreGroups = CATALOG_GROUPS.filter((g) => !ELECTIVE_GROUP_IDS.has(g.id));
  const electiveGroups = CATALOG_GROUPS.filter((g) => ELECTIVE_GROUP_IDS.has(g.id));

  const jumpTo = (id: string) => {
    document.getElementById(`stage-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="home">
      <section className="hero">
        <div>
          <h1>Home</h1>
          <p>
            Guides, lessons, and no-key gyms live in-app. Pick a subject bay — or continue where you left off.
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
              <span>Lessons</span>
              <span className="mono">{stats.lessons.done}/{stats.lessons.total}</span>
            </div>
            <div className="meter meter-lg"><i style={{ width: `${stats.lessons.pct}%` }} /></div>
          </div>
          <p className="hero-tip muted small">
            Tip: break one gym toggle at a time — no API key. Press <kbd>?</kbd> for shortcuts.
          </p>
        </div>
      </section>

      <nav className="stage-jump" aria-label="Jump to stage">
        {coreGroups.map((g) => (
          <button key={g.id} type="button" className="chip" style={{ ["--track" as any]: g.color }} onClick={() => jumpTo(g.id)}>
            {g.label}
          </button>
        ))}
        <button type="button" className="chip chip-ghost" onClick={() => jumpTo("electives")}>Electives</button>
      </nav>

      <p className="bay-legend muted small" aria-label="Bay status key">
        <span className="bay-stamp bay-stamp-open">Open</span>
        <span className="bay-stamp bay-stamp-next">Next</span>
        <span className="bay-stamp bay-stamp-left">Left off</span>
        <span className="bay-stamp bay-stamp-done">Done</span>
        <span>Bay inventory stamps</span>
      </p>

      {coreGroups.map((g) => {
        const group = stats.byGroup.find((x) => x.id === g.id);
        const gf = group?.lessons ?? { done: 0, total: 0, pct: 0 };
        return (
          <section key={g.id} id={`stage-${g.id}`} className="catalog-group" style={{ ["--track" as any]: g.color }}>
            <h2 className="home-section-title">
              {g.label}
              {gf.total > 0 ? (
                <span className="stage-progress mono muted small">{gf.done}/{gf.total}</span>
              ) : g.id === "assessment" ? (
                <span className="stage-progress mono muted small">{stats.drill.done}/{stats.drill.total} nailed</span>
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
                    <div className="track-card-head">
                      <div className="track-days">interview</div>
                      <span className={stats.drill.pct >= 100 ? "bay-stamp bay-stamp-done" : stats.drill.done > 0 ? "bay-stamp bay-stamp-left" : "bay-stamp bay-stamp-open"}>
                        {stats.drill.pct >= 100 ? "Done" : stats.drill.done > 0 ? "Left off" : "Open"}
                      </span>
                    </div>
                    <h3>Interview drill</h3>
                    <p>Answer aloud in under two minutes</p>
                    <div className="meter meter-card"><i style={{ width: `${stats.drill.pct}%` }} /></div>
                    <div className="small muted">{stats.drill.done}/{stats.drill.total} nailed</div>
                  </button>
                ) : (
                  <SubjectCard key={id} trackId={id} stats={stats} go={go} nextTrackId={nextTrackId} />
                ),
              )}
            </div>
          </section>
        );
      })}

      <details className="elective-drawer" id="stage-electives">
        <summary>
          <span className="home-section-title" style={{ border: 0, margin: 0, padding: 0 }}>Optional electives</span>
          <span className="muted small">Backend, ship, and interface bays — opt-in</span>
        </summary>
        {electiveGroups.map((g) => {
          const group = stats.byGroup.find((x) => x.id === g.id);
          const gf = group?.lessons ?? { done: 0, total: 0, pct: 0 };
          return (
            <section key={g.id} id={`stage-${g.id}`} className="catalog-group catalog-group-elective" style={{ ["--track" as any]: g.color }}>
              <h2 className="home-section-title">
                {g.label}
                {gf.total > 0 ? (
                  <span className="stage-progress mono muted small">{gf.done}/{gf.total}</span>
                ) : null}
              </h2>
              {gf.total > 0 && (
                <div className="meter meter-stage" style={{ margin: "0 0 10px", maxWidth: 280 }}>
                  <i style={{ width: `${gf.pct}%`, background: "var(--track)" }} />
                </div>
              )}
              <p className="catalog-group-blurb muted small">{g.blurb}</p>
              <div className="tracks">
                {g.subjectIds.map((id) => (
                  <SubjectCard key={id} trackId={id} stats={stats} go={go} nextTrackId={nextTrackId} />
                ))}
              </div>
            </section>
          );
        })}
      </details>
    </div>
  );
}
