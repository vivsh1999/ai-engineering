import { useEffect, useMemo, useRef, useState } from "react";
import { Inline } from "./Md";
import { Runtime, type Checkpoint, type Msg, type State, type StreamEvent } from "../engine/runtime";
import type { Opts, Preset, ResumeOption, SimDef } from "../sims/types";
import { GraphCanvas } from "./GraphCanvas";

type Tab = "state" | "messages" | "stream" | "checkpoints" | "world" | "tests";

const defaultOpts = (sim: SimDef): Opts => Object.fromEntries((sim.experiments ?? []).map((e) => [e.id, Boolean(e.default)]));

const fmt = (v: unknown) => JSON.stringify(v, null, 2);
const short = (v: unknown) => {
  const s = JSON.stringify(v);
  return s && s.length > 90 ? s.slice(0, 88) + "…" : s;
};

function useForceRender() {
  const [, set] = useState(0);
  return () => set((n) => n + 1);
}

export function GraphSim({ sim, simKey }: { sim: SimDef; simKey: string }) {
  const [opts, setOpts] = useState<Opts>(() => defaultOpts(sim));
  const threads = sim.threads ?? ["thread-1"];
  const [threadId, setThreadId] = useState(threads[0]);
  const [preset, setPreset] = useState<Preset>(sim.presets[0]);
  const [draft, setDraft] = useState<string>("");
  const [editing, setEditing] = useState(false);
  const [tab, setTab] = useState<Tab>("state");
  const [viewId, setViewId] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [chatText, setChatText] = useState("");
  const [banner, setBanner] = useState<string | null>(null);
  const [forkEdit, setForkEdit] = useState<string>("");
  const [testResults, setTestResults] = useState<{ name: string; pass: boolean; detail: string }[] | null>(null);
  const rerender = useForceRender();

  const spec = useMemo(() => sim.build(opts), [sim, opts]);
  const rtRef = useRef<Runtime | null>(null);
  if (!rtRef.current || rtRef.current.spec.id !== spec.id || (rtRef.current as any).__opts !== opts) {
    rtRef.current = new Runtime(spec, sim.world());
    (rtRef.current as any).__opts = opts;
  }
  const rt = rtRef.current;

  // Reset when the lesson changes.
  useEffect(() => {
    setOpts(defaultOpts(sim));
    setPreset(sim.presets[0]);
    setThreadId((sim.threads ?? ["thread-1"])[0]);
    setTestResults(null);
    setBanner(null);
    setTab("state");
  }, [simKey]);

  useEffect(() => setTestResults(null), [opts]);

  const hasMessages = Boolean(spec.channels.messages);
  const head = rt.head(threadId);
  const history = rt.history(threadId);
  const viewed = (viewId && history.find((c) => c.id === viewId)) || head;
  const status = rt.status(threadId);
  const visited = history.filter((c) => c.source === "loop" && c.node && !c.interrupt && !c.error).map((c) => c.node!);
  const parent = viewed?.parentId ? history.find((c) => c.id === viewed.parentId) : undefined;

  // Auto-play: one step every 600ms so the path is visible.
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      const ran = rt.step(threadId);
      setViewId(null);
      rerender();
      if (!ran) setPlaying(false);
    }, 600);
    return () => clearInterval(t);
  }, [playing, threadId, rt]);

  function inputFromDraft(): State {
    if (!editing) return preset.input;
    if (preset.input.messages) return { ...preset.input, messages: [{ ...preset.input.messages[0], id: undefined, content: draft }] };
    if (typeof preset.input.text === "string" && Object.keys(preset.input).length === 1) return { text: draft };
    return JSON.parse(draft);
  }

  function begin(play: boolean) {
    setBanner(null);
    let input: State;
    try {
      input = inputFromDraft();
    } catch {
      setBanner("Input is not valid JSON.");
      return;
    }
    if (status === "interrupted" || status === "running") {
      setBanner("This thread is mid-run. Step, resume, or press Reset first.");
      return;
    }
    rt.start(threadId, input);
    setViewId(null);
    if (play) setPlaying(true);
    else rerender();
  }

  function stepOnce() {
    setBanner(null);
    if (!head || status === "done" || status === "error") return begin(false);
    rt.step(threadId);
    setViewId(null);
    rerender();
  }

  function reset() {
    setPlaying(false);
    rtRef.current = new Runtime(spec, sim.world());
    (rtRef.current as any).__opts = opts;
    setViewId(null);
    setBanner(null);
    setTestResults(null);
    rerender();
  }

  function resume(value: unknown) {
    rt.resume(threadId, value);
    setPlaying(true);
  }

  function sendChat() {
    if (!chatText.trim() || !sim.chat) return;
    if (status === "interrupted" || status === "running") return;
    rt.start(threadId, sim.chat.make(chatText.trim()));
    setChatText("");
    setPlaying(true);
  }

  function restart() {
    setPlaying(false);
    const kept = spec.checkpointer === "postgres";
    rt.restartProcess();
    setBanner(kept
      ? "Process restarted. PostgresSaver still has every thread: pick up where you left off."
      : "Process restarted. InMemorySaver lived in RAM, so every thread is gone.");
    setViewId(null);
    rerender();
  }

  function fork(cp: Checkpoint) {
    let edit: State | undefined;
    if (forkEdit.trim()) {
      try { edit = JSON.parse(forkEdit); } catch { setBanner("Fork edit must be JSON, e.g. {\"queue\": \"billing\"}"); return; }
    }
    rt.fork(threadId, cp.id, edit);
    setForkEdit("");
    setViewId(null);
    setPlaying(true);
  }

  function runTests() {
    if (!sim.tests) return;
    setTestResults(sim.tests.map((t) => {
      try {
        const r = t.run(() => new Runtime(sim.build(opts), sim.world()));
        return { name: t.name, ...r };
      } catch (e) {
        return { name: t.name, pass: false, detail: String(e) };
      }
    }));
  }

  const resumeOptions: ResumeOption[] = head?.interrupt
    ? head.interrupt.static
      ? [{ label: "Continue: invoke(None, config)", value: null, tone: "neutral" }]
      : typeof sim.resume === "function" ? sim.resume(head.interrupt.payload) : sim.resume ?? [{ label: "Resume", value: true }]
    : [];

  const tabs: [Tab, string][] = [
    ["state", "State"],
    ...(hasMessages ? [["messages", "Messages"] as [Tab, string]] : []),
    ["stream", "Stream"],
    ["checkpoints", `Checkpoints (${history.length})`],
    ...(sim.renderWorld ? [["world", sim.worldTitle ?? "World"] as [Tab, string]] : []),
    ...(sim.tests ? [["tests", "Tests"] as [Tab, string]] : []),
  ];

  return (
    <div className="sim">
      <div className="sim-try"><span className="sim-try-tag">Try</span><span><Inline text={sim.tryFirst} /></span></div>

      <div className="sim-toolbar">
        <div className="presets">
          {sim.presets.map((p) => (
            <button key={p.label} className={`chip ${preset === p ? "chip-on" : ""}`} title={p.note} onClick={() => { setPreset(p); setEditing(false); }}>
              {p.label}
            </button>
          ))}
          <button className="chip chip-ghost" onClick={() => {
            const p = preset.input;
            setDraft(p.messages ? p.messages[0].content : typeof p.text === "string" && Object.keys(p).length === 1 ? p.text : fmt(p));
            setEditing((e) => !e);
          }}>{editing ? "Use preset" : "Edit input"}</button>
        </div>
        {preset.note && !editing && <div className="preset-note">{preset.note}</div>}
        {editing && <textarea className="draft" value={draft} onChange={(e) => setDraft(e.target.value)} rows={preset.input.text ? 5 : 3} spellCheck={false} />}

        <div className="controls">
          {threads.length > 1 && (
            <label className="thread-select">thread_id
              <select value={threadId} onChange={(e) => { setThreadId(e.target.value); setViewId(null); setPlaying(false); }}>
                {threads.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
          )}
          <button className="btn btn-primary" onClick={() => begin(true)} disabled={playing}>▶ Run</button>
          <button className="btn" onClick={stepOnce} disabled={playing || status === "interrupted"}>Step</button>
          <button className="btn" onClick={reset}>Reset</button>
          {sim.restart && <button className="btn btn-warn" onClick={restart} title="Kill the process and start a new one">⟲ Restart process</button>}
          <span className={`status status-${status}`}>{status}</span>
        </div>
      </div>

      {(sim.experiments?.length ?? 0) > 0 && (
        <div className="experiments">
          {sim.experiments!.map((e) => (
            <label key={e.id} className={`exp ${opts[e.id] ? "exp-on" : ""}`}>
              <input type="checkbox" checked={Boolean(opts[e.id])} onChange={(ev) => { setPlaying(false); setOpts({ ...opts, [e.id]: ev.target.checked }); }} />
              <span>
                <b>{e.label}</b>
                <small><Inline text={e.effect} /></small>
              </span>
            </label>
          ))}
        </div>
      )}

      {banner && <div className="banner banner-info">{banner}</div>}

      <div className="sim-body">
        <div className="canvas-wrap">
          <GraphCanvas
            spec={spec}
            next={status === "running" ? head?.next : []}
            visited={visited}
            lastNode={head?.node}
            paused={head?.interrupt?.node}
            failed={head?.error ? head.node ?? head.next[0] : undefined}
            done={status === "done"}
            attempts={rt.attempts(threadId)}
            subVisited={rt.lastSubgraph(threadId)?.visited}
          />
          <div className="legend">
            <span><i className="lg lg-next" />next</span>
            <span><i className="lg lg-visited" />ran</span>
            <span><i className="lg lg-paused" />paused</span>
            <span><i className="lg lg-cond" />conditional</span>
            <span>×n = times the node started</span>
          </div>
        </div>

        <div className="panel">
          {head?.interrupt && (
            <div className="interrupt-card">
              <div className="interrupt-title">{head.interrupt.static ? "⏸ Breakpoint" : "✋ interrupt()"} at <code>{head.interrupt.node}</code></div>
              <pre>{fmt(head.interrupt.payload)}</pre>
              <div className="resume-row">
                {resumeOptions.map((r) => (
                  <button key={r.label} className={`btn btn-${r.tone ?? "neutral"}`} onClick={() => resume(r.value)}>{r.label}</button>
                ))}
              </div>
            </div>
          )}
          {head?.error && <div className="banner banner-error"><b>Error</b> {head.error}</div>}

          <div className="tabs" role="tablist">
            {tabs.map(([id, label]) => (
              <button key={id} role="tab" aria-selected={tab === id} className={`tab ${tab === id ? "tab-on" : ""}`} onClick={() => setTab(id)}>{label}</button>
            ))}
          </div>

          <div className="tab-body">
            {tab === "state" && <StateView values={viewed?.values} prev={parent?.values} spec={spec} viewed={viewed} isHead={viewed === head} />}
            {tab === "messages" && <MessagesView messages={viewed?.values.messages ?? []} />}
            {tab === "stream" && <StreamView events={rt.events(threadId)} />}
            {tab === "checkpoints" && (
              <CheckpointList history={history} headId={head?.id} viewId={viewed?.id} onView={setViewId} onFork={fork} forkEdit={forkEdit} setForkEdit={setForkEdit} />
            )}
            {tab === "world" && sim.renderWorld && <div className="world">{sim.renderWorld(rt.world, viewed?.values ?? {})}</div>}
            {tab === "tests" && sim.tests && (
              <div className="tests">
                <button className="btn btn-primary" onClick={runTests}>Run test suite</button>
                <p className="muted small">Each test builds a fresh graph with the experiments above, runs one path, and asserts where it went.</p>
                {testResults && (
                  <>
                    <div className={`test-summary ${testResults.every((r) => r.pass) ? "ok" : "bad"}`}>
                      {testResults.filter((r) => r.pass).length}/{testResults.length} passed
                    </div>
                    {testResults.map((r) => (
                      <div key={r.name} className={`test-row ${r.pass ? "pass" : "fail"}`}>
                        <span>{r.pass ? "✔" : "✖"}</span>
                        <div><b>{r.name}</b><small>{r.detail}</small></div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>

          {sim.chat && (
            <div className="chat-input">
              <input value={chatText} placeholder={sim.chat.placeholder} onChange={(e) => setChatText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && sendChat()} />
              <button className="btn" onClick={sendChat} disabled={status === "interrupted" || status === "running"}>Send on {threadId}</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StateView({ values, prev, spec, viewed, isHead }: { values?: State; prev?: State; spec: any; viewed?: Checkpoint; isHead: boolean }) {
  if (!values) return <p className="muted">No state yet. Pick an input and press Run.</p>;
  const keys = Array.from(new Set([...Object.keys(spec.channels), ...Object.keys(values)]));
  return (
    <div>
      <div className="cp-meta">
        {isHead ? "Latest checkpoint" : "Viewing an older checkpoint"} · step {viewed?.step} · next: <code>{viewed?.next.length ? viewed.next.join(", ") : "END"}</code>
      </div>
      <table className="state-table">
        <tbody>
          {keys.map((k) => {
            const changed = JSON.stringify(values[k]) !== JSON.stringify(prev?.[k]);
            const reducer = spec.channels[k]?.reducer;
            const v = values[k];
            const display = k === "messages" && Array.isArray(v) ? `[${v.length} messages, see Messages tab]` : v === undefined ? "—" : typeof v === "string" ? JSON.stringify(v) : fmt(v);
            return (
              <tr key={k} className={changed && prev ? "changed" : ""}>
                <th>
                  {k}
                  {reducer && reducer !== "overwrite" && <span className="reducer">{reducer === "append" ? "operator.add" : "add_messages"}</span>}
                </th>
                <td><pre>{display}</pre></td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="muted small">Highlighted rows changed in this step.</p>
    </div>
  );
}

function MessagesView({ messages }: { messages: Msg[] }) {
  if (!messages.length) return <p className="muted">No messages.</p>;
  return (
    <div className="messages">
      {messages.map((m) => (
        <div key={m.id} className={`bubble bubble-${m.role}`}>
          <div className="bubble-role">{m.role === "ai" ? `AIMessage${m.name ? ` (name="${m.name}")` : ""}` : m.role === "tool" ? `ToolMessage · tool_call_id=${m.toolCallId}` : m.role === "human" ? "HumanMessage" : "SystemMessage"}</div>
          {m.content && <div className="bubble-text">{m.content}</div>}
          {m.toolCalls?.map((c) => (
            <div key={c.id} className="toolcall">⚒ <b>{c.name}</b>({short(c.args)}) <span className="muted">id={c.id}</span></div>
          ))}
        </div>
      ))}
    </div>
  );
}

function StreamView({ events }: { events: StreamEvent[] }) {
  const [mode, setMode] = useState<StreamEvent["mode"]>("updates");
  const [subgraphs, setSubgraphs] = useState(false);
  const shown = events.filter((e) => e.mode === mode && (subgraphs || !e.ns));
  const line = (e: StreamEvent) => {
    const body = e.mode === "updates" ? `{"${e.node}": ${short(e.update)}}`
      : e.mode === "values" ? short(e.values)
      : e.mode === "debug" ? `{"step": ${e.step}, "type": "${e.type}"${e.node ? `, "node": "${e.node}"` : ""}} ${e.detail}`
      : e.text;
    return subgraphs ? `(${e.ns ? `("${e.ns}",)` : "()"}, ${body})` : body;
  };
  return (
    <div>
      <div className="stream-controls">
        <span className="muted small">stream_mode=</span>
        {(["updates", "values", "debug", "custom"] as const).map((m) => (
          <button key={m} className={`chip ${mode === m ? "chip-on" : ""}`} onClick={() => setMode(m)}>"{m}"</button>
        ))}
        <label className="small"><input type="checkbox" checked={subgraphs} onChange={(e) => setSubgraphs(e.target.checked)} /> subgraphs=True</label>
      </div>
      {shown.length === 0 ? <p className="muted">Nothing streamed in this mode yet.</p> : (
        <ol className="stream">
          {shown.map((e, i) => <li key={i} className={e.ns ? "nested" : ""}><code>{line(e)}</code></li>)}
        </ol>
      )}
      <p className="muted small">
        {mode === "updates" && "One chunk per node: only the keys it returned. Cheap to send to a UI."}
        {mode === "values" && "The full state after every step. Simple, but heavier."}
        {mode === "debug" && "Tasks, results and checkpoints: what you want when a run gets stuck."}
        {mode === "custom" && "Whatever nodes write with get_stream_writer() (here: node logs)."}
      </p>
    </div>
  );
}

function CheckpointList({ history, headId, viewId, onView, onFork, forkEdit, setForkEdit }: {
  history: Checkpoint[]; headId?: string; viewId?: string; onView: (id: string | null) => void; onFork: (cp: Checkpoint) => void; forkEdit: string; setForkEdit: (s: string) => void;
}) {
  if (!history.length) return <p className="muted">No checkpoints yet. With a checkpointer, one is saved after every step.</p>;
  const sel = history.find((c) => c.id === viewId);
  return (
    <div>
      <p className="muted small">graph.get_state_history(config). Click one to inspect it; fork to time-travel.</p>
      <ol className="cps">
        {[...history].reverse().map((c) => (
          <li key={c.id} className={`${c.id === viewId ? "sel" : ""} ${c.id === headId ? "head" : ""}`} onClick={() => onView(c.id === headId ? null : c.id)}>
            <span className="cp-step">step {c.step}</span>
            <span className={`cp-src cp-${c.source}`}>{c.source}</span>
            <span className="cp-node">{c.node ?? "input"}</span>
            <span className="cp-next">→ {c.interrupt ? "⏸ " + c.interrupt.node : c.error ? "error" : c.next.join(", ") || "END"}</span>
          </li>
        ))}
      </ol>
      {sel && (
        <div className="fork">
          <div className="small">Fork from step {sel.step} (optionally edit state as JSON, like <code>update_state</code>):</div>
          <input value={forkEdit} onChange={(e) => setForkEdit(e.target.value)} placeholder='{"queue": "billing"}' />
          <button className="btn" onClick={() => onFork(sel)}>Fork & replay</button>
        </div>
      )}
    </div>
  );
}
