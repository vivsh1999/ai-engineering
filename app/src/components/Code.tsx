import { Highlight, themes } from "prism-react-renderer";
import { useState } from "react";

export function Code({ code, lang, title }: { code: string; lang: string; title?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1200); }).catch(() => {});
  };
  return (
    <div className="code">
      {title && <div className="code-title">{title}</div>}
      <button className="copy" onClick={copy}>{copied ? "Copied" : "Copy"}</button>
      <Highlight code={code.trimEnd()} language={lang === "ts" ? "tsx" : lang} theme={themes.vsDark}>
        {({ tokens, getLineProps, getTokenProps }) => (
          <pre>
            {tokens.map((line, i) => (
              <div key={i} {...getLineProps({ line })}>
                <span className="ln">{i + 1}</span>
                {line.map((token, k) => <span key={k} {...getTokenProps({ token })} />)}
              </div>
            ))}
          </pre>
        )}
      </Highlight>
    </div>
  );
}

export function CodeTabs({ files }: { files: { label: string; lang: string; code: string; path?: string; run?: string }[] }) {
  const [i, setI] = useState(0);
  const f = files[i];
  return (
    <div className="codetabs">
      <div className="codetabs-bar">
        {files.map((x, k) => (
          <button key={x.label} className={`tab ${k === i ? "tab-on" : ""}`} onClick={() => setI(k)}>{x.label}</button>
        ))}
      </div>
      {(f.path || f.run) && (
        <div className="code-meta">
          {f.path && <span>path <code>{f.path}</code></span>}
          {f.run && <span>run <code>{f.run}</code></span>}
        </div>
      )}
      <Code code={f.code} lang={f.lang} />
    </div>
  );
}
