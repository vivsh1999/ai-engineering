import { useState } from "react";
import { createAccount, deleteCloudData, signIn, signOut, useSyncStatus } from "../store";

const ADJ = ["brave","calm","clever","eager","gentle","happy","keen","lucky","merry","noble","proud","quick","quiet","swift","witty","bold","bright","cosmic","crisp","daring","fuzzy","golden","jolly","lively","mellow","nimble","plucky","rapid","sunny","tidy","vivid","zesty"];
const NOUN = ["otter","falcon","maple","comet","harbor","lynx","meadow","orbit","panda","quartz","raven","spruce","tiger","willow","zebra","badger","cedar","dolphin","ember","fjord","gecko","heron","iris","juniper","koala","lagoon","marmot","nebula","osprey","pebble","robin","sparrow"];
const pick = (n: number) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
const suggest = () => `${ADJ[pick(ADJ.length)]}-${NOUN[pick(NOUN.length)]}-${1000 + pick(9000)}`;

const LABEL = { idle: "Synced", syncing: "Syncing…", synced: "Synced", offline: "Offline", error: "Sync error" } as const;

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
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const signedIn = Boolean(s.username);

  const run = async (fn: () => Promise<void>, ok = "") => {
    setBusy(true); setMsg("");
    try { await fn(); setMsg(ok); } catch (e) { setMsg(e instanceof Error ? e.message : "Something went wrong."); }
    setBusy(false);
  };

  const title = !signedIn ? "Save progress online" : `${LABEL[s.state]}${s.pending > 0 ? ` · ${s.pending} pending` : ""}`;
  return (
    <div className="sync">
      <button type="button" className="icon-btn sync-btn" title={title} aria-label={`Sync: ${title}`}
        onClick={() => { setOpen((o) => !o); if (!name && !signedIn) setName(suggest()); }} aria-expanded={open}>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><path d="M17 21v-8H7v8M7 3v5h8" />
        </svg>
        <span className={`sync-dot sync-badge ${signedIn ? `sync-${s.state}` : "sync-local"}`} aria-hidden />
      </button>
      {open && (
        <div className="sync-pop">
          {signedIn ? (
            <>
              <p className="small">Signed in as <b>{s.username}</b></p>
              <p className="muted small">
                Enter this username on another device to continue where you left off. Anyone who knows it can open your progress, so don't share it.
                Changes save here first and sync when you're online. Last sync: {ago(s.lastSynced)}.
              </p>
              {s.error && <p className="small sync-err">{s.error}</p>}
              <div className="row-gap">
                <button className="btn small" disabled={busy || s.state === "syncing"} onClick={() => s.syncNow()}>Sync now</button>
                <button className="btn btn-ghost small" disabled={busy} onClick={() => { signOut(); setOpen(false); }}>Sign out</button>
              </div>
              <button className="btn btn-ghost small" disabled={busy}
                onClick={() => { if (confirm("Delete your username and cloud copy? Progress on this device is kept.")) run(deleteCloudData); }}>
                Delete cloud data
              </button>
            </>
          ) : (
            <>
              <p className="muted small">
                Progress is saved on this device and works offline. Pick a username to also back it up online and continue on other devices.
              </p>
              <div className="row-gap">
                <input className="mono small" value={name} onChange={(e) => setName(e.target.value.toLowerCase())} placeholder="username" aria-label="Username"
                  autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={24} />
                <button className="btn btn-ghost small" title="Suggest a username" aria-label="Suggest a username" onClick={() => setName(suggest())}>↻</button>
              </div>
              <div className="row-gap">
                <button className="btn btn-primary small" disabled={busy || !name.trim()} onClick={() => run(() => createAccount(name))}>Create &amp; sync</button>
                <button className="btn small" disabled={busy || !name.trim()} onClick={() => run(() => signIn(name))}>I have one</button>
              </div>
              <p className="muted small">Nothing is sent to the server until you do this.</p>
            </>
          )}
          {msg && <p className="small sync-err">{msg}</p>}
        </div>
      )}
    </div>
  );
}
