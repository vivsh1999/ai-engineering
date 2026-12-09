import { caseStudiesFor, type CaseStudy, type CaseStudySubject } from "../content/caseStudies";
import { Mermaid } from "./Mermaid";

function CaseCard({ study }: { study: CaseStudy }) {
  return (
    <article className="case-card">
      <header className="case-card-head">
        <h3>{study.title}</h3>
        <p className="muted small">Source org: {study.org}</p>
        {study.afterLessons && study.afterLessons.length > 0 && (
          <p className="muted small">After lessons: {study.afterLessons.map((id) => <code key={id} style={{ marginRight: 6 }}>{id}</code>)}</p>
        )}
      </header>
      <div className="case-grid">
        <div>
          <h4>Problem</h4>
          <p>{study.problem}</p>
          <h4>Approach</h4>
          <p>{study.approach}</p>
          <h4>What happened</h4>
          <p>{study.outcome}</p>
          <h4>Takeaway</h4>
          <p className="case-takeaway">{study.takeaway}</p>
        </div>
        <div className="case-diagram">
          <h4>Diagram</h4>
          <Mermaid chart={study.mermaid} />
        </div>
      </div>
      <footer className="case-sources">
        <h4>Original sources</h4>
        <ul>
          {study.sources.map((s) => (
            <li key={s.href}>
              <a href={s.href} target="_blank" rel="noreferrer">{s.label}</a>
            </li>
          ))}
        </ul>
      </footer>
    </article>
  );
}

export function CaseStudiesSection({
  subject,
  title = "Case studies",
  blurb = "Real industry and research write-ups — read these after the lessons and guide. Each case includes sources and a diagram.",
}: {
  subject: CaseStudySubject;
  title?: string;
  blurb?: string;
}) {
  const studies = caseStudiesFor(subject);
  if (studies.length === 0) return null;

  return (
    <section className="card case-studies">
      <h2>
        {title}{" "}
        <span className="muted small">
          {studies.length} real example{studies.length === 1 ? "" : "s"}
        </span>
      </h2>
      <p className="muted small">{blurb}</p>
      <div className="case-list">
        {studies.map((s) => (
          <CaseCard key={s.id} study={s} />
        ))}
      </div>
    </section>
  );
}
