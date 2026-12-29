import { Fragment, type ReactNode } from "react";
import { withTerms } from "./Term";

/** Tiny markdown: headings, paragraphs, lists, tables, fenced code, `code`, **bold**, [links](url). */
function inline(text: string, terms = true): ReactNode[] {
  const out: ReactNode[] = [];
  const seen = new Set<string>();
  const plain = (s: string) => out.push(...(terms ? withTerms(s, seen, out.length) : [s]));
  const re = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) plain(text.slice(last, m.index));
    const t = m[0];
    if (t.startsWith("`")) out.push(<code key={k++}>{t.slice(1, -1)}</code>);
    else if (t.startsWith("**")) out.push(<strong key={k++}>{withTerms(t.slice(2, -2), seen, k)}</strong>);
    else {
      const [, label, href] = t.match(/\[([^\]]+)\]\(([^)]+)\)/)!;
      out.push(<a key={k++} href={href} target="_blank" rel="noreferrer">{label}</a>);
    }
    last = m.index + t.length;
  }
  if (last < text.length) plain(text.slice(last));
  return out;
}

/** Pass terms={false} inside buttons: a tooltip there would swallow the click. */
export function Inline({ text, terms = true }: { text: string; terms?: boolean }) {
  return <>{inline(text, terms)}</>;
}

function isTableRow(line: string): boolean {
  const t = line.trim();
  return t.startsWith("|") && t.endsWith("|") && t.includes("|", 1);
}

function isSeparatorRow(line: string): boolean {
  return /^\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)+\|?\s*$/.test(line.trim());
}

function splitCells(line: string): string[] {
  const t = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return t.split("|").map((c) => c.trim());
}

function renderTable(lines: string[], key: number): ReactNode {
  const rows = lines.filter((l) => isTableRow(l) && !isSeparatorRow(l));
  if (rows.length === 0) return <p key={key}>{inline(lines.join(" "))}</p>;
  const [head, ...body] = rows;
  const headers = splitCells(head);
  return (
    <div key={key} className="md-table-wrap">
      <table className="md-table">
        <thead>
          <tr>
            {headers.map((h, j) => (
              <th key={j}>{inline(h)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row, r) => (
            <tr key={r}>
              {splitCells(row).map((cell, c) => (
                <td key={c}>{inline(cell)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function renderFence(lines: string[], key: number): ReactNode {
  const open = lines[0]?.trim() ?? "";
  const closeIdx = lines.findIndex((l, i) => i > 0 && /^```\s*$/.test(l.trim()));
  const body = closeIdx > 0 ? lines.slice(1, closeIdx) : lines.slice(1);
  const lang = open.replace(/^```/, "").trim();
  return (
    <pre key={key} className="md-pre">
      <code className={lang ? `language-${lang}` : undefined}>{body.join("\n")}</code>
    </pre>
  );
}

function renderHeading(line: string, key: number): ReactNode {
  const m = /^(#{1,3})\s+(.+)$/.exec(line.trim());
  if (!m) return <p key={key}>{inline(line)}</p>;
  const level = m[1].length;
  const content = inline(m[2]);
  if (level === 1) return <h2 key={key}>{content}</h2>;
  if (level === 2) return <h2 key={key}>{content}</h2>;
  return <h3 key={key}>{content}</h3>;
}

function renderBlock(b: string, i: number): ReactNode {
  const lines = b.split("\n").filter((l, idx, arr) => !(l === "" && (idx === 0 || idx === arr.length - 1)));
  if (lines.length === 0) return null;

  // Heading-only block (## / ###), or heading then rest.
  if (/^#{1,3}\s/.test(lines[0].trim())) {
    if (lines.length === 1) return renderHeading(lines[0], i);
    return (
      <Fragment key={i}>
        {renderHeading(lines[0], 0)}
        {renderBlock(lines.slice(1).join("\n"), 1)}
      </Fragment>
    );
  }

  // Fenced code block.
  if (/^```/.test(lines[0].trim())) return renderFence(lines, i);

  // Pipe table (optional separator row).
  if (lines.length >= 2 && lines.every((l) => isTableRow(l) || isSeparatorRow(l))) {
    return renderTable(lines, i);
  }

  if (lines.every((l) => /^- /.test(l))) {
    return (
      <ul key={i}>
        {lines.map((l, j) => (
          <li key={j}>{inline(l.slice(2))}</li>
        ))}
      </ul>
    );
  }
  if (lines.every((l) => /^\d+\. /.test(l))) {
    return (
      <ol key={i}>
        {lines.map((l, j) => (
          <li key={j}>{inline(l.replace(/^\d+\. /, ""))}</li>
        ))}
      </ol>
    );
  }

  // A lead-in line followed by a list.
  const firstList = lines.findIndex((l) => /^(- |\d+\. )/.test(l));
  if (firstList > 0 && lines.slice(firstList).every((l) => /^(- |\d+\. )/.test(l))) {
    const ordered = /^\d+\. /.test(lines[firstList]);
    const items = lines.slice(firstList).map((l, j) => <li key={j}>{inline(l.replace(/^(- |\d+\. )/, ""))}</li>);
    return (
      <Fragment key={i}>
        <p>{inline(lines.slice(0, firstList).join(" "))}</p>
        {ordered ? <ol>{items}</ol> : <ul>{items}</ul>}
      </Fragment>
    );
  }

  return <p key={i}>{inline(lines.join(" "))}</p>;
}

export function Md({ text }: { text: string }) {
  const blocks = text.trim().split(/\n\s*\n/);
  return <div className="md">{blocks.map((b, i) => renderBlock(b, i))}</div>;
}
