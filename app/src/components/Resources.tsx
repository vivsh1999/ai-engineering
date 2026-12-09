import { useMemo, useState } from "react";
import { COVERAGE_MAP } from "../content/coverage";
import { BLOGS, MUST_CHECK, RESOURCE_CATEGORIES, RESOURCE_COUNT, RESOURCES, type Resource } from "../content/resources";

const TIER_ORDER = { S: 0, A: 1, B: 2 } as const;

export function Resources({ go }: { go: (id: string) => void }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("all");
  const [tier, setTier] = useState<"all" | "S" | "A" | "B">("all");
  const [mustOnly, setMustOnly] = useState(false);
  const [blogsOnly, setBlogsOnly] = useState(false);

  const filtered = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return RESOURCES
      .filter((r) => (cat === "all" ? true : r.category === cat))
      .filter((r) => (tier === "all" ? true : r.tier === tier))
      .filter((r) => (mustOnly ? r.must : true))
      .filter((r) => (blogsOnly ? r.kind === "blog" : true))
      .filter((r) => {
        if (!words.length) return true;
        const hay = `${r.title} ${r.why} ${r.category} ${(r.subjects ?? []).join(" ")}`.toLowerCase();
        return words.every((w) => hay.includes(w));
      })
      .sort((a, b) => {
        if (Boolean(b.must) !== Boolean(a.must)) return Number(b.must) - Number(a.must);
        return TIER_ORDER[a.tier] - TIER_ORDER[b.tier] || a.title.localeCompare(b.title);
      });
  }, [q, cat, tier, mustOnly, blogsOnly]);

  const byCat = useMemo(() => {
    const m = new Map<string, Resource[]>();
    for (const r of filtered) {
      const list = m.get(r.category) ?? [];
      list.push(r);
      m.set(r.category, list);
    }
    return [...m.entries()];
  }, [filtered]);

  return (
    <div className="resources">
      <header className="lesson-head" style={{ ["--track" as any]: "var(--c-ops)" }}>
        <div className="crumbs"><span className="track-dot" /> Optional depth · researched Dec 2026</div>
        <h1>{RESOURCE_COUNT} AI Engineering resources</h1>
        <p className="scenario">
          <span>How</span>
          This library is optional further reading. Learn in the subject guides, lessons, and gyms first — come here only when you want more depth or background. Shortlist and S-tier help you filter; nothing here is required to finish a subject.
        </p>
        <div className="lesson-stats">
          <span>{MUST_CHECK.length} must-check</span>
          <span>{BLOGS.length} blogs</span>
          <span>{filtered.length} showing</span>
          <button className="btn" onClick={() => go("home")}>← Hub home</button>
        </div>
      </header>

      <section className="card">
        <div className="res-filters">
          <input
            className="res-search"
            placeholder="Search: evals, OWASP, LangGraph, pgvector, SWE-bench…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            autoFocus
          />
          <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category">
            <option value="all">All categories</option>
            {RESOURCE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={tier} onChange={(e) => setTier(e.target.value as typeof tier)} aria-label="Tier">
            <option value="all">All tiers</option>
            <option value="S">S — must-master</option>
            <option value="A">A — excellent</option>
            <option value="B">B — useful</option>
          </select>
          <label className="res-must">
            <input type="checkbox" checked={mustOnly} onChange={(e) => setMustOnly(e.target.checked)} />
            Must-check only
          </label>
          <label className="res-must">
            <input type="checkbox" checked={blogsOnly} onChange={(e) => setBlogsOnly(e.target.checked)} />
            Blogs only
          </label>
        </div>
      </section>

      {!mustOnly && !blogsOnly && !q && cat === "all" && tier === "all" && (
        <section className="card">
          <h2>Coverage map <span className="muted small">by ADLC stage · beginner → advanced</span></h2>
          <p className="muted small">Ordered like the Home catalog (Foundations → Build → Knowledge → Test → Ship → Interfaces). Library is optional depth.</p>
          <div className="coverage-grid">
            {COVERAGE_MAP.map((c) => (
              <div key={c.subject} className="coverage-row">
                <b>{c.subject}</b>
                <span className={`pill ${c.status === "strong" ? "pill-good" : "pill-info"}`}>{c.status}</span>
                <span className="muted small coverage-group">{c.group}</span>
                <span className="muted small"><b>B</b> {c.beginner}</span>
                <span className="muted small"><b>I</b> {c.intermediate}</span>
                <span className="muted small"><b>A</b> {c.advanced}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {!mustOnly && !q && cat === "all" && tier === "all" && !blogsOnly && (
        <section className="card">
          <h2>Must-check shortlist</h2>
          <p className="muted small">The 2026 stack you should actually open before collecting more bookmarks.</p>
          <ul className="res-list">
            {MUST_CHECK.map((r) => <ResourceRow key={r.id} r={r} />)}
          </ul>
        </section>
      )}

      {byCat.map(([category, items]) => (
        <section key={category} className="card">
          <h2>{category} <small className="muted">{items.length}</small></h2>
          <ul className="res-list">
            {items.map((r) => <ResourceRow key={r.id} r={r} />)}
          </ul>
        </section>
      ))}

      {filtered.length === 0 && (
        <section className="card"><p className="muted">No matches. Clear filters or try “evals”, “security”, “RAG”.</p></section>
      )}
    </div>
  );
}

function ResourceRow({ r }: { r: Resource }) {
  return (
    <li className="res-row">
      <div className="res-meta">
        <span className={`tier tier-${r.tier}`}>{r.tier}</span>
        {r.kind === "blog" && <span className="pill pill-info">blog</span>}
        {r.must && <span className="pill pill-good">must</span>}
        {r.verified && <span className="pill pill-info">verified</span>}
        <span className="muted small">{r.cost}</span>
        {r.subjects?.length ? <span className="muted small">{r.subjects.join(" · ")}</span> : null}
      </div>
      <a href={r.url} target="_blank" rel="noreferrer">{r.title}</a>
      <p className="muted small">{r.why}</p>
    </li>
  );
}
