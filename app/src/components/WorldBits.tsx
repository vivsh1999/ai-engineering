import type { ReactNode } from "react";

export function Pill({ tone = "neutral", children }: { tone?: "good" | "bad" | "warn" | "info" | "neutral"; children: ReactNode }) {
  return <span className={`pill pill-${tone}`}>{children}</span>;
}

export function Kv({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div className="kv">
      <span>{k}</span>
      <b>{v}</b>
    </div>
  );
}

export function Rows({ title, items, empty, danger }: { title: string; items: string[]; empty: string; danger?: boolean }) {
  return (
    <div className={`rows ${danger ? "rows-danger" : ""}`}>
      <div className="rows-title">
        {title} <span className="muted">({items.length})</span>
      </div>
      {items.length === 0 ? (
        <div className="muted small">{empty}</div>
      ) : (
        <ol>
          {items.map((it, i) => (
            <li key={i}>
              <code>{it}</code>
            </li>
          ))}
        </ol>
      )}
      {danger && <div className="rows-warn">More than one row: this write was not safe to repeat.</div>}
    </div>
  );
}
