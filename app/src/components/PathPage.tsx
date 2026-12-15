import { LESSONS, SCHEDULE, TRACKS, lessonsForDay, trackForDay } from "../content";
import { todayDay, useProgress } from "../store";

/** Optional 16-day guided path — not required to use the hub. */
export function PathPage({ go }: { go: (id: string) => void }) {
  const { progress, update } = useProgress();
  const today = todayDay(progress.startDate);
  const doneIds = new Set(Object.entries(progress.lessons).filter(([, v]) => v.done).map(([k]) => k));
  const drillDone = Object.values(progress.drill).filter((d) => d.rating === "nailed").length;
  const pathLessons = LESSONS.filter((l) => l.day > 0);
  const pathDone = pathLessons.filter((l) => doneIds.has(l.id)).length;

  return (
    <div className="path-page">
      <header className="lesson-head" style={{ ["--track" as any]: "var(--c-lg)" }}>
        <div className="crumbs"><span className="track-dot" /> Optional · Guided path</div>
        <h1>16-day guided path</h1>
        <p className="scenario">
          <span>Note</span>
          Follow this only if you want a sequence. Prefer picking stages on Home (Foundations → Build → Backend → Knowledge → Test → Ship). Electives (Backend from MERN, MCP, voice, deploy, TypeScript, inference) and the Models / Adaptation subjects are choosable anytime — not required on this 16-day path.
        </p>
        <div className="lesson-stats">
          <span>{pathDone}/{pathLessons.length} path lessons</span>
          <label className="stat start" style={{ margin: 0 }}>
            <span>Plan start date</span>
            <input type="date" value={progress.startDate ?? ""} onChange={(e) => update((p) => ({ ...p, startDate: e.target.value || undefined }))} />
          </label>
          {today && lessonsForDay(today)[0] && (
            <button className="btn btn-primary" onClick={() => go(lessonsForDay(today)[0].id)}>Today is day {today}</button>
          )}
          <button className="btn" onClick={() => go("home")}>← Subjects</button>
        </div>
      </header>

      <section className="schedule card">
        <h2>Schedule</h2>
        <p className="muted small">About 1.5–2 hours a day. Each block ends with something you can show in an interview or PR.</p>
        <ol className="days">
          {SCHEDULE.map((d) => {
            const ls = lessonsForDay(d.day);
            const all = (ls.length > 0 && ls.every((l) => doneIds.has(l.id))) || (d.day === 21 && drillDone >= 8);
            const track = trackForDay(d.day);
            const color = TRACKS.find((t) => t.id === track)?.color ?? "var(--c-lg)";
            return (
              <li key={d.day} className={`${today === d.day ? "today" : ""} ${all ? "complete" : ""}`} style={{ ["--track" as any]: color }}>
                <div className="day-num">{all ? "✓" : d.day}</div>
                <div className="day-body">
                  <b>{d.title}</b>
                  <span className="muted small">Build: {d.build}</span>
                  <div className="day-links">
                    {ls.map((l) => (
                      <button key={l.id} className={`chip ${doneIds.has(l.id) ? "chip-done" : ""}`} onClick={() => go(l.id)}>{l.title}</button>
                    ))}
                    {d.day === 21 && <button className="chip" onClick={() => go("review")}>Interview drill</button>}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
