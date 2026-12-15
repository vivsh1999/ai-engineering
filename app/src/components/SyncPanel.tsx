import { useState } from "react";
import { deleteCloudData, linkWithCode, useSyncStatus } from "../store";

const LABEL = { idle: "Not synced yet", syncing: "Syncing…", synced: "Synced", offline: "Offline", error: "Sync error" } as const;

function ago(t?: number) {
  if (!t) return "never";
  const s = Math.max(0, Math.round((Date.now() - t) / 1000));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  return `${Math.floor(s / 3600)} h ago`;
}

export function SyncPanel() {
  const s = useSyncStatus();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<void>, ok: string) => {
    setBusy(true); setMsg("");
    try { await fn(); setMsg(ok); } catch (e) { setMsg(e instanceof Error ? e.message : "Something went wrong."); }
    setBusy(false);
  };

  return (
    <div className="sync">
      <button type="button" className="sync-chip" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span className={`sync-dot sync-${s.state}`} aria-hidden />
        {LABEL[s.state]}
        {s.pending > 0 && <small> · {s.pending} pending</small>}
      </button>
      {open && (
        <div className="sync-pop">
          <p className="muted small">
            Progress is saved on this device and works offline. It syncs to your anonymous account whenever you're online.
            Last sync: {ago(s.lastSynced)}.
          </p>
          {s.error && <p className="small sync-err">{s.error}</p>}
          <button className="btn small" disabled={busy || s.state === "syncing"} onClick={() => s.syncNow()}>Sync now</button>
          {s.code && (
            <>
              <p className="muted small">Sync code — paste it on another device to share this progress. Keep it private.</p>
              <div className="row-gap">
                <input className="mono small" readOnly value={s.code} onFocus={(e) => e.currentTarget.select()} aria-label="Sync code" />
                <button className="btn small" onClick={() => { navigator.clipboard?.writeText(s.code!); setMsg("Copied."); }}>Copy</button>
              </div>
            </>
          )}
          <p className="muted small">Have a code from another device?</p>
          <div className="row-gap">
            <input className="mono small" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Paste sync code" aria-label="Paste sync code" />
            <button className="btn small" disabled={busy || !code.trim()} onClick={() => run(async () => { await linkWithCode(code); setCode(""); }, "Linked and merged.")}>Link</button>
          </div>
          {s.userId && (
            <button className="btn btn-ghost small" disabled={busy}
              onClick={() => { if (confirm("Delete your cloud copy? Progress on this device is kept.")) run(deleteCloudData, "Cloud data deleted."); }}>
              Delete cloud data
            </button>
          )}
          {msg && <p className="small">{msg}</p>}
        </div>
      )}
    </div>
  );
}
