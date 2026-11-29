/**
 * Procedural circuit board for the page background (components/Circuit.tsx).
 *
 * Copper is routed on a grid with right-angle turns and kept at least one empty cell away from
 * other traces, so the board reads like a real PCB rather than noise: small chips fan their pins out
 * in nested buses, traces wander in from the edges, and the rest end on vias and pads.
 * Pure and deterministic — the same size and seed always route the same board.
 */

export type Pt = { x: number; y: number };
export type Terminal = "via" | "pad" | "none";

export type Trace = {
  pts: Pt[];
  /** Length of the trace up to each point; the last entry equals `len`. */
  cum: number[];
  len: number;
  start: Terminal;
  end: Terminal;
  /** Bounding box as [minX, minY, maxX, maxY]. */
  box: [number, number, number, number];
};

export type Chip = {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Pin stubs as [x1, y1, x2, y2]. */
  pins: [number, number, number, number][];
  /** The pin-1 dot. */
  mark: Pt;
};

export type Board = { width: number; height: number; grid: number; traces: Trace[]; chips: Chip[] };

/** Right, down, left, up. */
const DX = [1, 0, -1, 0];
const DY = [0, 1, 0, -1];

/** mulberry32: a tiny seeded PRNG returning floats in [0, 1). */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Drops repeated and collinear points, then measures the polyline. */
function makeTrace(raw: Pt[], start: Terminal, end: Terminal): Trace {
  const pts: Pt[] = [raw[0]];
  for (let i = 1; i < raw.length; i++) {
    const p = raw[i];
    const q = pts[pts.length - 1];
    if (p.x === q.x && p.y === q.y) continue;
    const o = pts[pts.length - 2];
    if (o && ((o.x === q.x && q.x === p.x) || (o.y === q.y && q.y === p.y))) {
      pts[pts.length - 1] = p; // still heading the same way: extend the last segment
      continue;
    }
    pts.push(p);
  }
  const cum = [0];
  let [minX, minY, maxX, maxY] = [pts[0].x, pts[0].y, pts[0].x, pts[0].y];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    cum.push(cum[i - 1] + Math.abs(b.x - a.x) + Math.abs(b.y - a.y)); // segments are axis-aligned
    minX = Math.min(minX, b.x);
    minY = Math.min(minY, b.y);
    maxX = Math.max(maxX, b.x);
    maxY = Math.max(maxY, b.y);
  }
  return { pts, cum, len: cum[cum.length - 1], start, end, box: [minX, minY, maxX, maxY] };
}

export function generateBoard(width: number, height: number, seed = 7): Board {
  const rnd = seeded(seed ^ Math.imul(Math.round(width), 2654435761) ^ Math.imul(Math.round(height), 40503));
  const grid = Math.round(Math.min(26, Math.max(18, width / 62)));
  const cols = Math.floor(width / grid) + 2;
  const rows = Math.floor(height / grid) + 2;
  const ox = (width - (cols - 1) * grid) / 2;
  const oy = (height - (rows - 1) * grid) / 2;
  const X = (c: number) => ox + c * grid;
  const Y = (r: number) => oy + r * grid;

  /** 0 = free, -1 = chip body, n > 0 = the id of the trace through that cell. */
  const occ = new Int32Array(cols * rows);
  const BLOCK = -1;
  const inside = (c: number, r: number) => c >= 0 && r >= 0 && c < cols && r < rows;
  const at = (c: number, r: number) => r * cols + c;
  /** A cell is usable when nothing but trace `id` itself touches it, diagonals included. */
  const clear = (c: number, r: number, id: number) => {
    for (let j = -1; j <= 1; j++)
      for (let i = -1; i <= 1; i++) {
        if (!inside(c + i, r + j)) continue;
        const v = occ[at(c + i, r + j)];
        if (v !== 0 && v !== id) return false;
      }
    return true;
  };

  const traces: Trace[] = [];
  const chips: Chip[] = [];
  let nextId = 1;

  /**
   * Routes one trace from cell (c, r) heading `dir`. `lead` is an extra first point (a pin tip,
   * or a spot off the board for traces that enter from an edge). `plan` fixes the first run and
   * turn, which is how a chip's pins fan out as a nested bus. `relaxed` lets the first cell sit
   * right against a chip body.
   */
  const route = (
    c: number,
    r: number,
    dir: number,
    start: Terminal,
    opts: { lead?: Pt; plan?: { run: number; turn: 1 | 3 }; relaxed?: boolean } = {},
  ) => {
    const id = nextId++;
    if (!inside(c, r) || occ[at(c, r)] !== 0 || (!opts.relaxed && !clear(c, r, id))) return;
    const cells = [at(c, r)];
    occ[cells[0]] = id;
    const pts: Pt[] = opts.lead ? [opts.lead] : [];
    pts.push({ x: X(c), y: Y(r) });

    let steps = 0;
    let exited = false;
    const runs = 1 + Math.floor(rnd() * 3);
    for (let run = 0; run <= runs; run++) {
      const want = run === 0 && opts.plan ? opts.plan.run : 2 + Math.floor(rnd() * 12);
      let k = 0;
      while (k < want) {
        const nc = c + DX[dir];
        const nr = r + DY[dir];
        if (!inside(nc, nr)) {
          exited = true; // runs off the board: the copper keeps going out of sight
          c = nc;
          r = nr;
          break;
        }
        if (occ[at(nc, nr)] !== 0 || !clear(nc, nr, id)) break;
        c = nc;
        r = nr;
        cells.push(at(c, r));
        occ[at(c, r)] = id;
        k++;
        steps++;
      }
      pts.push({ x: X(c), y: Y(r) });
      if (exited || k === 0) break;
      const turn = run === 0 && opts.plan ? opts.plan.turn : rnd() < 0.5 ? 1 : 3;
      dir = (dir + turn) % 4;
    }

    if (steps < 3) {
      for (const i of cells) occ[i] = 0; // too short to look like anything: give the cells back
      return;
    }
    const end: Terminal = exited ? "none" : rnd() < 0.66 ? "via" : "pad";
    traces.push(makeTrace(pts, start, end));
  };

  // --- Chips, each fanning a bus out of its top and bottom pins.
  const chipCount = Math.max(2, Math.min(7, Math.round((width * height) / 360000)));
  for (let n = 0, tries = 0; n < chipCount && tries < 90; tries++) {
    const cw = 3 + Math.floor(rnd() * 4); // body width in cells: 3–6
    const ch = 2 + Math.floor(rnd() * 2); // body height in cells: 2–3
    const c0 = 2 + Math.floor(rnd() * Math.max(1, cols - cw - 4));
    const r0 = 3 + Math.floor(rnd() * Math.max(1, rows - ch - 6));
    let free = true;
    for (let r = r0 - 3; r < r0 + ch + 3 && free; r++)
      for (let c = c0 - 2; c < c0 + cw + 2; c++)
        if (inside(c, r) && occ[at(c, r)] !== 0) {
          free = false;
          break;
        }
    if (!free) continue;
    for (let r = r0; r < r0 + ch; r++) for (let c = c0; c < c0 + cw; c++) occ[at(c, r)] = BLOCK;

    const x0 = X(c0) - grid * 0.42;
    const x1 = X(c0 + cw - 1) + grid * 0.42;
    const y0 = Y(r0) - grid * 0.3;
    const y1 = Y(r0 + ch - 1) + grid * 0.3;
    const stub = grid * 0.42;
    const pins: Chip["pins"] = [];
    for (let c = c0; c < c0 + cw; c++) pins.push([X(c), y0, X(c), y0 - stub], [X(c), y1, X(c), y1 + stub]);
    chips.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0, pins, mark: { x: x0 + grid * 0.36, y: y0 + grid * 0.36 } });
    n++;

    // Every other pin carries copper. All of a side's traces turn the same way, and the pin nearest
    // that side turns first, so the runs nest inside each other like a real bus.
    const first = c0 + (rnd() < 0.5 ? 0 : 1);
    const columns: number[] = [];
    for (let c = first; c < c0 + cw; c += 2) columns.push(c);
    for (const side of [-1, 1] as const) {
      const dir = side < 0 ? 3 : 1; // up out of the top edge, down out of the bottom
      const turn: 1 | 3 = rnd() < 0.5 ? 1 : 3;
      const towardPlusX = DX[(dir + turn) % 4] > 0;
      const order = towardPlusX ? [...columns].reverse() : columns;
      order.forEach((c, rank) => {
        if (rnd() > 0.8) return;
        const r = side < 0 ? r0 - 1 : r0 + ch;
        const lead = { x: X(c), y: side < 0 ? y0 - stub : y1 + stub };
        route(c, r, dir, "none", { lead, plan: { run: 1 + rank * 2, turn }, relaxed: true });
      });
    }
  }

  // --- Traces entering from the edges of the screen.
  const edges = Math.round((width + height) / 170);
  for (let n = 0; n < edges; n++) {
    const side = Math.floor(rnd() * 4);
    const r = 1 + Math.floor(rnd() * (rows - 2));
    const c = 1 + Math.floor(rnd() * (cols - 2));
    if (side === 0) route(0, r, 0, "none", { lead: { x: X(-1), y: Y(r) } });
    else if (side === 1) route(c, 0, 1, "none", { lead: { x: X(c), y: Y(-1) } });
    else if (side === 2) route(cols - 1, r, 2, "none", { lead: { x: X(cols), y: Y(r) } });
    else route(c, rows - 1, 3, "none", { lead: { x: X(c), y: Y(rows) } });
  }

  // --- Free traces from a via or pad somewhere on the board.
  const interior = Math.round((width * height) / 30000);
  for (let n = 0; n < interior; n++) {
    const c = 1 + Math.floor(rnd() * (cols - 2));
    const r = 1 + Math.floor(rnd() * (rows - 2));
    route(c, r, Math.floor(rnd() * 4), rnd() < 0.55 ? "via" : "pad");
  }

  return { width, height, grid, traces, chips };
}

/** The point `s` along a trace (clamped to its ends). */
export function pointAt(t: Trace, s: number): Pt {
  if (s <= 0) return t.pts[0];
  if (s >= t.len) return t.pts[t.pts.length - 1];
  let i = 1;
  while (t.cum[i] < s) i++;
  const a = t.pts[i - 1];
  const b = t.pts[i];
  const k = (s - t.cum[i - 1]) / (t.cum[i] - t.cum[i - 1]);
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
}

/** Adds the stretch of a trace between lengths `a` and `b` (a < b) to the current path. */
export function tracePart(ctx: CanvasRenderingContext2D, t: Trace, a: number, b: number) {
  const p = pointAt(t, a);
  ctx.moveTo(p.x, p.y);
  for (let i = 1; i < t.pts.length; i++) {
    if (t.cum[i] <= a) continue;
    if (t.cum[i] >= b) break;
    ctx.lineTo(t.pts[i].x, t.pts[i].y);
  }
  const q = pointAt(t, b);
  ctx.lineTo(q.x, q.y);
}

/** The closest point on a trace to (x, y): its distance and how far along the trace it lies. */
export function nearestOn(t: Trace, x: number, y: number) {
  let best = { d: Infinity, s: 0 };
  for (let i = 1; i < t.pts.length; i++) {
    const a = t.pts[i - 1];
    const b = t.pts[i];
    const seg = t.cum[i] - t.cum[i - 1];
    const k = seg ? Math.max(0, Math.min(1, ((x - a.x) * (b.x - a.x) + (y - a.y) * (b.y - a.y)) / (seg * seg))) : 0;
    const px = a.x + (b.x - a.x) * k;
    const py = a.y + (b.y - a.y) * k;
    const d = Math.hypot(x - px, y - py);
    if (d < best.d) best = { d, s: t.cum[i - 1] + seg * k };
  }
  return best;
}
