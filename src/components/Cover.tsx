import Image from "next/image";
import { has, type Project } from "@/content";
import { sections } from "@/content/ui";
import { slug } from "@/lib/text";
import { Icon } from "./Icon";

const t = sections.work;

/** Seeded pseudo-random numbers (FNV-1a hash → mulberry32), so a cover draws identically everywhere. */
function seeded(seed: string) {
  let a = 2166136261;
  for (let i = 0; i < seed.length; i++) a = Math.imul(a ^ seed.charCodeAt(i), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let x = Math.imul(a ^ (a >>> 15), a | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

const W = 400;
const H = 225;
const GAP = 52 * 52; // squared: no two devices closer than 52 units
const lerp = (a: number, b: number, t: number) => Math.round((a + (b - a) * t) * 10) / 10;

/**
 * A still frame of the hero's signal mesh, different for each project: devices on an even scatter,
 * each wired to its two nearest, a few hubs, and one hub sending a packet down a wire with a ping
 * around it. Integer coordinates, squared distances and a fixed tie-break keep the server and the
 * browser drawing exactly the same picture.
 */
function MeshMap({ seed }: { seed: string }) {
  const rand = seeded(seed);
  const pts: [number, number][] = [];
  for (let tries = 0; pts.length < 15 && tries < 600; tries++) {
    const x = 12 + Math.round(rand() * (W - 24));
    const y = 12 + Math.round(rand() * (H - 24));
    if (pts.every(([px, py]) => (px - x) ** 2 + (py - y) ** 2 >= GAP)) pts.push([x, y]);
  }
  const hub = (i: number) => i % 6 === 0;

  const wires: { a: number; b: number; d2: number }[] = [];
  const seen = new Set<number>();
  pts.forEach(([x, y], i) => {
    pts
      .map(([px, py], j) => ({ j, d2: (px - x) ** 2 + (py - y) ** 2 }))
      .filter(({ j }) => j !== i)
      .sort((p, q) => p.d2 - q.d2 || p.j - q.j)
      .slice(0, 2)
      .forEach(({ j, d2 }) => {
        const key = Math.min(i, j) * 64 + Math.max(i, j);
        if (seen.has(key)) return;
        seen.add(key);
        wires.push({ a: i, b: j, d2 });
      });
  });
  const longest = Math.max(1, ...wires.map((w) => w.d2));

  // the packet leaves a hub when one has a wire, otherwise any device
  const fromHub = wires.filter((w) => hub(w.a) || hub(w.b));
  const pool = fromHub.length ? fromHub : wires;
  const wire = pool[Math.floor(rand() * pool.length)];
  const [src, dst] = wire && !hub(wire.a) && hub(wire.b) ? [wire.b, wire.a] : [wire?.a, wire?.b];
  const at = (t: number) =>
    src === undefined || dst === undefined
      ? null
      : ([lerp(pts[src][0], pts[dst][0], t), lerp(pts[src][1], pts[dst][1], t)] as const);
  const trail = [
    [0.2, 0.36, "0.2"],
    [0.36, 0.52, "0.45"],
    [0.52, 0.68, "0.85"],
  ] as const;
  const packet = at(0.68);

  return (
    <svg className="cover-mesh" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {wires.map(({ a, b, d2 }, i) => (
        <line
          key={i}
          x1={pts[a][0]}
          y1={pts[a][1]}
          x2={pts[b][0]}
          y2={pts[b][1]}
          strokeOpacity={(0.75 - (0.4 * d2) / longest).toFixed(2)}
        />
      ))}
      {packet &&
        trail.map(([t0, t1, o]) => {
          const p0 = at(t0)!;
          const p1 = at(t1)!;
          return <line key={t0} className="cover-trail" x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} strokeOpacity={o} />;
        })}
      {src !== undefined && (
        <>
          <circle className="cover-ping" cx={pts[src][0]} cy={pts[src][1]} r={11} strokeOpacity="0.6" />
          <circle className="cover-ping" cx={pts[src][0]} cy={pts[src][1]} r={19} strokeOpacity="0.25" />
        </>
      )}
      {pts.map(([x, y], i) =>
        hub(i) ? <circle key={i} className="cover-hub" cx={x} cy={y} r={4.2} /> : <circle key={i} cx={x} cy={y} r={2.2} />,
      )}
      {packet && <circle className="cover-packet" cx={packet[0]} cy={packet[1]} r={3.4} />}
    </svg>
  );
}

/**
 * The top of a project card: the project's photo when portfolio.json names one (`cover`), otherwise a
 * drawn cover — a tint by kind, a still of the signal mesh and the card's badge (the company,
 * contest or programme) set large. The kind, status and dates sit on top as chips either way.
 */
export function Cover({ project: p }: { project: Project }) {
  return (
    <div className="cover" data-kind={p.kind}>
      {has(p.cover) ? (
        <Image src={p.cover} alt="" fill sizes="(min-width: 1100px) 400px, (min-width: 700px) 50vw, 100vw" />
      ) : (
        <>
          <MeshMap seed={p.slug} />
          <p className="cover-word">{p.badge}</p>
        </>
      )}
      <span className="cover-kind">{t.kinds[p.kind] ?? p.kind}</span>
      {p.status && (
        <span className="status" data-status={slug(p.status)}>
          {p.status}
        </span>
      )}
      {p.period && (
        <span className="date-chip">
          <Icon name="calendar" />
          {p.period}
        </span>
      )}
    </div>
  );
}
