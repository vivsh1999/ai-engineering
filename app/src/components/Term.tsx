import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { GLOSSARY } from "../content/glossary";

const TERMS = new RegExp(`(?<![\\w-])(?:${GLOSSARY.map((g) => `(${g.match})`).join("|")})(?![\\w-])`, "g");

/** A dotted-underlined word that explains itself on hover, keyboard focus or tap. */
export function Term({ tip, children }: { tip: string; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number; width: number; above: boolean } | null>(null);
  const id = useId();

  const show = () => {
    const r = ref.current!.getBoundingClientRect();
    const width = Math.min(280, innerWidth - 16);
    const above = r.bottom + 140 > innerHeight;
    setPos({ width, above, left: Math.max(8, Math.min(r.left, innerWidth - width - 8)), top: above ? r.top - 6 : r.bottom + 6 });
  };
  const hide = () => setPos(null);

  useEffect(() => {
    if (!pos) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && hide();
    addEventListener("scroll", hide, true);
    addEventListener("keydown", onKey);
    return () => { removeEventListener("scroll", hide, true); removeEventListener("keydown", onKey); };
  }, [pos]);

  return (
    <span
      ref={ref}
      className="term"
      tabIndex={0}
      aria-describedby={pos ? id : undefined}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      // Terms can sit inside a checkbox label or a <summary>: a tap explains, it doesn't toggle.
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); ref.current!.focus(); show(); }}
    >
      {children}
      {pos && createPortal(
        <span id={id} role="tooltip" className={`term-tip ${pos.above ? "term-tip-above" : ""}`} style={{ left: pos.left, top: pos.top, width: pos.width }}>{tip}</span>,
        document.body,
      )}
    </span>
  );
}

/** Wraps the first use of each glossary term in a plain string. `seen` is shared across one text block. */
export function withTerms(text: string, seen: Set<string>, key: number): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(TERMS)) {
    const entry = GLOSSARY[m.slice(1).findIndex((g) => g !== undefined)];
    if (seen.has(entry.match)) continue;
    seen.add(entry.match);
    out.push(text.slice(last, m.index), <Term key={`t${key}-${m.index}`} tip={entry.tip}>{m[0]}</Term>);
    last = m.index + m[0].length;
  }
  out.push(text.slice(last));
  return out;
}
