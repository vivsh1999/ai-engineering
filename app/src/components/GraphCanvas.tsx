import { END, START, type GraphSpec, type NodeKind } from "../engine/runtime";

interface Props {
  spec: GraphSpec;
  next?: string[];
  visited: string[];
  lastNode?: string;
  paused?: string;
  failed?: string;
  done?: boolean;
  attempts: Record<string, number>;
  subVisited?: string[];
}

const H = 40;
const nodeW = (label: string) => Math.max(124, label.length * 7.6 + 50);
const pillW = 66;

const KIND_ICON: Record<NodeKind, string> = {
  code: "ƒ",
  llm: "✦",
  tools: "⚒",
  human: "✋",
  subgraph: "⧉",
  middleware: "◇",
};

interface Box { x: number; y: number; w: number; h: number }

function boxOf(spec: GraphSpec, id: string): Box {
  const p = spec.layout[id] ?? { x: 0, y: 0 };
  if (id === START || id === END) return { x: p.x, y: p.y, w: pillW, h: 26 };
  return { x: p.x, y: p.y, w: nodeW(id), h: H };
}

/** Point where the ray from the box centre towards (tx,ty) leaves the box. */
function clip(b: Box, tx: number, ty: number) {
  const dx = tx - b.x, dy = ty - b.y;
  if (dx === 0 && dy === 0) return { x: b.x, y: b.y };
  const sx = Math.abs(dx) / (b.w / 2 + 3), sy = Math.abs(dy) / (b.h / 2 + 3);
  const s = Math.max(sx, sy);
  return { x: b.x + dx / s, y: b.y + dy / s };
}

interface EdgeDef { from: string; to: string; kind: "static" | "cond" | "command"; label?: string }

export function edgesOf(spec: GraphSpec): EdgeDef[] {
  const out: EdgeDef[] = spec.edges.map(([from, to]) => ({ from, to, kind: "static" }));
  for (const c of spec.cond ?? []) for (const t of c.targets) out.push({ from: c.from, to: t, kind: "cond", label: c.labels?.[t] });
  for (const [from, ends] of Object.entries(spec.commandEnds ?? {})) for (const to of ends) out.push({ from, to, kind: "command" });
  return out;
}

export function GraphCanvas({ spec, next = [], visited, lastNode, paused, failed, done, attempts, subVisited }: Props) {
  const ids = [START, ...spec.nodes.map((n) => n.id), END].filter((id) => spec.layout[id]);
  const boxes = Object.fromEntries(ids.map((id) => [id, boxOf(spec, id)]));
  const edges = edgesOf(spec).filter((e) => boxes[e.from] && boxes[e.to]);
  const subNode = spec.nodes.find((n) => n.sub);

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const b of Object.values(boxes)) {
    minX = Math.min(minX, b.x - b.w / 2); maxX = Math.max(maxX, b.x + b.w / 2);
    minY = Math.min(minY, b.y - b.h / 2); maxY = Math.max(maxY, b.y + b.h / 2);
  }
  const subOrigin = subNode ? { x: boxes[subNode.id].x + boxes[subNode.id].w / 2 + 120, y: boxes[subNode.id].y - 90 } : null;
  if (subNode && subOrigin) {
    maxX = Math.max(maxX, subOrigin.x + 110);
    minY = Math.min(minY, subOrigin.y - 30);
    maxY = Math.max(maxY, subOrigin.y + 200);
  }
  const pad = 34;
  const vb = `${minX - pad} ${minY - pad} ${maxX - minX + pad * 2} ${maxY - minY + pad * 2}`;

  const pairs = new Set(edges.map((e) => `${e.from}>${e.to}`));
  const visitedSet = new Set(visited);
  const traversed = new Set<string>();
  const seq = [START, ...visited, ...(done ? [END] : [])];
  for (let i = 0; i < seq.length - 1; i++) traversed.add(`${seq[i]}>${seq[i + 1]}`);

  return (
    <svg className="graph" viewBox={vb} role="img" aria-label={`Graph ${spec.id}`}>
      <defs>
        {["edge", "hot", "muted"].map((k) => (
          <marker key={k} id={`arrow-${k}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" className={`arrowhead arrowhead-${k}`} />
          </marker>
        ))}
      </defs>

      {edges.map((e, i) => {
        const a = boxes[e.from], b = boxes[e.to];
        const back = pairs.has(`${e.to}>${e.from}`);
        // Offset two-way edges so both arrows stay visible.
        const nx = -(b.y - a.y), ny = b.x - a.x;
        const len = Math.hypot(nx, ny) || 1;
        const off = back ? 9 : 0;
        const ox = (nx / len) * off, oy = (ny / len) * off;
        const p1 = clip(a, b.x + ox, b.y + oy);
        const p2 = clip(b, a.x + ox, a.y + oy);
        const s = { x: p1.x + ox, y: p1.y + oy }, t = { x: p2.x + ox, y: p2.y + oy };
        const hot = traversed.has(`${e.from}>${e.to}`);
        const cls = `edge edge-${e.kind} ${hot ? "edge-hot" : ""}`;
        const mx = (s.x + t.x) / 2, my = (s.y + t.y) / 2;
        return (
          <g key={i}>
            <line x1={s.x} y1={s.y} x2={t.x} y2={t.y} className={cls} markerEnd={`url(#arrow-${hot ? "hot" : e.kind === "static" ? "edge" : "muted"})`} />
            {e.label && (
              <g className={`edge-label ${hot ? "edge-label-hot" : ""}`}>
                <rect x={mx - e.label.length * 3.1 - 6} y={my - 9} width={e.label.length * 6.2 + 12} height={18} rx={9} />
                <text x={mx} y={my + 4} textAnchor="middle">{e.label}</text>
              </g>
            )}
          </g>
        );
      })}

      {ids.map((id) => {
        const b = boxes[id];
        if (id === START || id === END) {
          const hot = id === START ? visited.length > 0 || next.length > 0 : done;
          return (
            <g key={id} className={`terminal ${hot ? "terminal-hot" : ""}`}>
              <rect x={b.x - b.w / 2} y={b.y - b.h / 2} width={b.w} height={b.h} rx={13} />
              <text x={b.x} y={b.y + 4} textAnchor="middle">{id === START ? "START" : "END"}</text>
            </g>
          );
        }
        const node = spec.nodes.find((n) => n.id === id)!;
        const state = failed === id ? "failed" : paused === id ? "paused" : next.includes(id) ? "next" : lastNode === id ? "last" : visitedSet.has(id) ? "visited" : "idle";
        const runs = attempts[id] ?? 0;
        return (
          <g key={id} className={`node node-${state} node-kind-${node.kind ?? "code"}`}>
            <rect x={b.x - b.w / 2} y={b.y - b.h / 2} width={b.w} height={b.h} rx={10} />
            <text x={b.x - b.w / 2 + 14} y={b.y + 4} className="node-icon">{KIND_ICON[node.kind ?? "code"]}</text>
            <text x={b.x + 9} y={b.y + (node.note ? 0 : 4)} textAnchor="middle" className="node-label">{id}</text>
            {node.note && <text x={b.x + 9} y={b.y + 13} textAnchor="middle" className="node-note">{node.note}</text>}
            {runs > 1 && (
              <g className="runs-badge">
                <circle cx={b.x + b.w / 2 - 2} cy={b.y - b.h / 2 + 2} r={10} />
                <text x={b.x + b.w / 2 - 2} y={b.y - b.h / 2 + 6} textAnchor="middle">×{runs}</text>
              </g>
            )}
            {state === "paused" && <text x={b.x} y={b.y + b.h / 2 + 16} textAnchor="middle" className="paused-label">paused: waiting for a human</text>}
          </g>
        );
      })}

      {subNode?.sub && subOrigin && (
        <g className="subgraph">
          <rect x={subOrigin.x - 100} y={subOrigin.y - 26} width={200} height={232} rx={14} className="subgraph-box" />
          <text x={subOrigin.x} y={subOrigin.y - 8} textAnchor="middle" className="subgraph-title">child: {subNode.sub.id}</text>
          <line x1={boxes[subNode.id].x + boxes[subNode.id].w / 2} y1={boxes[subNode.id].y} x2={subOrigin.x - 100} y2={subOrigin.y + 90} className="edge edge-command" />
          {[START, ...subNode.sub.nodes.map((n) => n.id), END].map((cid, i) => {
            const y = subOrigin.y + 18 + i * 50;
            const term = cid === START || cid === END;
            const w = term ? pillW : nodeW(cid);
            const hot = subVisited?.includes(cid) || (term && (subVisited?.length ?? 0) > 0);
            return (
              <g key={cid} className={term ? `terminal ${hot ? "terminal-hot" : ""}` : `node node-${hot ? "visited" : "idle"}`}>
                {i > 0 && <line x1={subOrigin.x} y1={y - 50 + (i === 1 ? 13 : 20)} x2={subOrigin.x} y2={y - (term ? 13 : 20)} className={`edge ${hot ? "edge-hot" : ""}`} markerEnd={`url(#arrow-${hot ? "hot" : "edge"})`} />}
                <rect x={subOrigin.x - w / 2} y={y - (term ? 13 : 18)} width={w} height={term ? 26 : 36} rx={term ? 13 : 9} />
                <text x={subOrigin.x} y={y + 4} textAnchor="middle" className={term ? "" : "node-label"}>{term ? (cid === START ? "START" : "END") : cid}</text>
              </g>
            );
          })}
        </g>
      )}
    </svg>
  );
}
