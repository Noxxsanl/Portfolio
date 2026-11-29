"use client";

import { useEffect, useRef } from "react";
import {
  generateBoard,
  nearestOn,
  pointAt,
  tracePart,
  type Board,
  type Pt,
  type Terminal,
  type Trace,
} from "@/lib/circuit";
import { hasFinePointer, prefersReducedMotion } from "@/lib/motion";
import { useBoot } from "./Providers";

const LIME = "214,226,90";
const COLOR = {
  trace: "#383d1b",
  chip: "#43481f",
  chipFill: "#0d0e09",
  via: "#4f5527",
  viaCore: "#646c31",
  pad: "#2a2e15",
};
const TAU = Math.PI * 2;
/** Radius of the light the cursor casts on the copper. */
const LIGHT = 230;
/** Boot-up routing: the last trace starts `SPREAD` ms in and each takes `EACH` ms to lay. */
const SPREAD = 950;
const EACH = 700;
/** Clicks on these are UI, not pokes at the board. */
const UI = "a, button, input, textarea, select, label, summary, [role='button']";

type Pulse = { t: Trace; s: number; from: number; dir: 1 | -1; v: number; tail: number; hit: boolean };
type Ring = { x: number; y: number; t0: number; r0: number; r1: number; life: number };
type Paths = {
  traces: Path2D;
  chips: Path2D;
  pins: Path2D;
  marks: Path2D;
  viaRings: Path2D;
  viaCores: Path2D;
  pads: Path2D;
};

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Adds the via or pad at point `p` to the given paths. */
function addTerminal(paths: Pick<Paths, "viaRings" | "viaCores" | "pads">, kind: Terminal, p: Pt) {
  if (kind === "via") {
    paths.viaRings.moveTo(p.x + 4.6, p.y);
    paths.viaRings.arc(p.x, p.y, 4.6, 0, TAU);
    paths.viaCores.moveTo(p.x + 1.8, p.y);
    paths.viaCores.arc(p.x, p.y, 1.8, 0, TAU);
  } else if (kind === "pad") {
    paths.pads.rect(p.x - 5.5, p.y - 5.5, 11, 11);
  }
}

function buildPaths(board: Board): Paths {
  const paths: Paths = {
    traces: new Path2D(),
    chips: new Path2D(),
    pins: new Path2D(),
    marks: new Path2D(),
    viaRings: new Path2D(),
    viaCores: new Path2D(),
    pads: new Path2D(),
  };
  for (const t of board.traces) {
    paths.traces.moveTo(t.pts[0].x, t.pts[0].y);
    for (let i = 1; i < t.pts.length; i++) paths.traces.lineTo(t.pts[i].x, t.pts[i].y);
    addTerminal(paths, t.start, t.pts[0]);
    addTerminal(paths, t.end, t.pts[t.pts.length - 1]);
  }
  for (const c of board.chips) {
    if ("roundRect" in paths.chips) paths.chips.roundRect(c.x, c.y, c.w, c.h, 4);
    else (paths.chips as Path2D).rect(c.x, c.y, c.w, c.h); // pre-2023 browsers
    for (const [x1, y1, x2, y2] of c.pins) {
      paths.pins.moveTo(x1, y1);
      paths.pins.lineTo(x2, y2);
    }
    paths.marks.moveTo(c.mark.x + 2.2, c.mark.y);
    paths.marks.arc(c.mark.x, c.mark.y, 2.2, 0, TAU);
  }
  return paths;
}

function drawChips(ctx: CanvasRenderingContext2D, paths: Paths) {
  ctx.lineWidth = 1.25;
  ctx.fillStyle = COLOR.chipFill;
  ctx.fill(paths.chips);
  ctx.strokeStyle = COLOR.chip;
  ctx.stroke(paths.chips);
  ctx.stroke(paths.pins);
  ctx.fillStyle = COLOR.chip;
  ctx.fill(paths.marks);
}

function drawTerminals(ctx: CanvasRenderingContext2D, paths: Pick<Paths, "viaRings" | "viaCores" | "pads">) {
  ctx.fillStyle = COLOR.pad;
  ctx.fill(paths.pads);
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = COLOR.via;
  ctx.stroke(paths.viaRings);
  ctx.fillStyle = COLOR.viaCore;
  ctx.fill(paths.viaCores);
}

/**
 * The fixed backdrop: a procedurally routed circuit board (lib/circuit.ts) on two canvases — the
 * copper itself, drawn once, and a live layer on top. After the boot screen the traces lay
 * themselves outward from the hero name; then signals run along them, the copper lights up under
 * the cursor, and clicking empty space injects current into the nearest traces.
 */
export function Circuit() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const baseRef = useRef<HTMLCanvasElement>(null);
  const liveRef = useRef<HTMLCanvasElement>(null);
  const startRef = useRef<(() => void) | null>(null);
  const { booted } = useBoot();

  useEffect(() => {
    const wrap = wrapRef.current;
    const base = baseRef.current;
    const live = liveRef.current;
    const bctx = base?.getContext("2d");
    const lctx = live?.getContext("2d");
    if (!wrap || !base || !live || !bctx || !lctx) return;
    const reduced = prefersReducedMotion();
    const fine = hasFinePointer();

    let W = 0;
    let H = 0;
    let dpr = 1;
    let board: Board = { width: 0, height: 0, grid: 20, traces: [], chips: [] };
    let paths = buildPaths(board);
    let order: { t: Trace; delay: number; rev: boolean }[] = [];
    let introAt = -1;
    let introDone = false;
    const pulses: Pulse[] = [];
    const rings: Ring[] = [];
    const pointer = { x: 0, y: 0, on: false };
    let light = 0;
    let spawnIn = 0.3;
    let drewLast = true;

    /** Routing order for the intro: traces nearest the name lay first, from their nearer end. */
    const plan = () => {
      let o: Pt = { x: W * 0.3, y: H * 0.45 };
      const name = document.querySelector(".name")?.getBoundingClientRect();
      if (name && name.width) o = { x: name.left + name.width / 2, y: name.top + name.height / 2 };
      const far = Math.hypot(Math.max(o.x, W - o.x), Math.max(o.y, H - o.y)) || 1;
      order = board.traces.map((t) => {
        const a = t.pts[0];
        const b = t.pts[t.pts.length - 1];
        const da = Math.hypot(a.x - o.x, a.y - o.y);
        const db = Math.hypot(b.x - o.x, b.y - o.y);
        return { t, delay: (Math.min(da, db) / far) * SPREAD, rev: db < da };
      });
    };

    const drawBase = () => {
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bctx.clearRect(0, 0, W, H);
      if (!introDone) return; // until then the intro draws on the live layer
      bctx.lineWidth = 1.25;
      bctx.lineJoin = "miter";
      bctx.strokeStyle = COLOR.trace;
      bctx.stroke(paths.traces);
      drawChips(bctx, paths);
      drawTerminals(bctx, paths);
    };

    const build = () => {
      W = live.clientWidth;
      H = live.clientHeight;
      if (!W || !H) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      for (const c of [base, live]) {
        c.width = Math.round(W * dpr);
        c.height = Math.round(H * dpr);
      }
      board = generateBoard(W, H);
      paths = buildPaths(board);
      pulses.length = 0;
      rings.length = 0;
      plan();
      drawBase();
      drewLast = true;
    };

    /** One frame of the boot-up routing. Returns true once every trace is down. */
    const drawIntro = (ctx: CanvasRenderingContext2D, elapsed: number) => {
      let done = true;
      const heads: Pt[] = [];
      const landed = { viaRings: new Path2D(), viaCores: new Path2D(), pads: new Path2D() };
      ctx.beginPath();
      for (const o of order) {
        const f = clamp((elapsed - o.delay) / EACH, 0, 1);
        if (f < 1) done = false;
        if (f <= 0) continue;
        const len = o.t.len * (1 - Math.pow(1 - f, 3));
        if (o.rev) tracePart(ctx, o.t, o.t.len - len, o.t.len);
        else tracePart(ctx, o.t, 0, len);
        if (f < 1) heads.push(pointAt(o.t, o.rev ? o.t.len - len : len));
        else {
          addTerminal(landed, o.t.start, o.t.pts[0]);
          addTerminal(landed, o.t.end, o.t.pts[o.t.pts.length - 1]);
        }
      }
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = COLOR.trace;
      ctx.stroke();
      ctx.globalAlpha = clamp(elapsed / 600, 0, 1);
      drawChips(ctx, paths);
      ctx.globalAlpha = 1;
      drawTerminals(ctx, landed);
      // the bright tips of the copper being laid
      ctx.fillStyle = `rgba(${LIME},0.16)`;
      for (const h of heads) {
        ctx.beginPath();
        ctx.arc(h.x, h.y, 6, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = `rgb(${LIME})`;
      for (const h of heads) {
        ctx.beginPath();
        ctx.arc(h.x, h.y, 1.8, 0, TAU);
        ctx.fill();
      }
      return done;
    };

    const drawLight = (ctx: CanvasRenderingContext2D) => {
      const { x, y } = pointer;
      const haze = ctx.createRadialGradient(x, y, 0, x, y, light * 1.2);
      haze.addColorStop(0, `rgba(${LIME},0.06)`);
      haze.addColorStop(1, `rgba(${LIME},0)`);
      ctx.fillStyle = haze;
      ctx.fillRect(x - light * 1.2, y - light * 1.2, light * 2.4, light * 2.4);

      const g = ctx.createRadialGradient(x, y, 0, x, y, light);
      g.addColorStop(0, `rgba(${LIME},0.95)`);
      g.addColorStop(0.42, `rgba(${LIME},0.34)`);
      g.addColorStop(1, `rgba(${LIME},0)`);
      ctx.strokeStyle = g;
      ctx.fillStyle = g;
      ctx.lineWidth = 1.4;
      ctx.stroke(paths.traces);
      ctx.stroke(paths.chips);
      ctx.stroke(paths.pins);
      ctx.lineWidth = 1.5;
      ctx.stroke(paths.viaRings);
      ctx.fill(paths.viaCores);
      ctx.globalAlpha = 0.45;
      ctx.fill(paths.pads);
      ctx.globalAlpha = 1;
    };

    const spawn = (dt: number) => {
      spawnIn -= dt;
      const cap = clamp(Math.round(board.traces.length / 9), 3, 9);
      if (spawnIn > 0 || pulses.length >= cap || !board.traces.length) return;
      spawnIn = 0.25 + Math.random() * 0.65;
      const t = board.traces[(Math.random() * board.traces.length) | 0];
      if (t.len < board.grid * 4) return;
      const dir = Math.random() < 0.5 ? 1 : -1;
      const s = dir > 0 ? 0 : t.len;
      pulses.push({ t, s, from: s, dir, v: 140 + Math.random() * 170, tail: 40 + Math.random() * 70, hit: false });
    };

    const step = (dt: number, now: number) => {
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.s += p.dir * p.v * dt;
        if (!p.hit && (p.dir > 0 ? p.s >= p.t.len : p.s <= 0)) {
          p.hit = true; // the signal lands: its via or pad flashes
          const kind = p.dir > 0 ? p.t.end : p.t.start;
          if (kind !== "none") {
            const q = pointAt(p.t, p.dir > 0 ? p.t.len : 0);
            rings.push({ x: q.x, y: q.y, t0: now, r0: 4, r1: 17, life: 520 });
          }
        }
        if (p.dir > 0 ? p.s - p.tail >= p.t.len : p.s + p.tail <= 0) pulses.splice(i, 1);
      }
    };

    const drawPulse = (ctx: CanvasRenderingContext2D, p: Pulse) => {
      const head = clamp(p.s, 0, p.t.len);
      const tail = p.dir > 0 ? clamp(p.s - p.tail, p.from, p.t.len) : clamp(p.s + p.tail, 0, p.from);
      const a = Math.min(head, tail);
      const b = Math.max(head, tail);
      if (b - a < 0.5) return;
      const hp = pointAt(p.t, head);
      const tp = pointAt(p.t, tail);
      ctx.beginPath();
      tracePart(ctx, p.t, a, b);
      ctx.lineWidth = 6;
      ctx.strokeStyle = `rgba(${LIME},0.13)`;
      ctx.stroke();
      const g = ctx.createLinearGradient(tp.x, tp.y, hp.x, hp.y);
      g.addColorStop(0, `rgba(${LIME},0)`);
      g.addColorStop(1, `rgba(${LIME},1)`);
      ctx.lineWidth = 1.7;
      ctx.strokeStyle = g;
      ctx.stroke();
      if (head > 0 && head < p.t.len) {
        ctx.beginPath();
        ctx.arc(hp.x, hp.y, 2.1, 0, TAU);
        ctx.fillStyle = "#f3f8c6";
        ctx.fill();
      }
    };

    const drawRings = (ctx: CanvasRenderingContext2D, now: number) => {
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        const k = (now - r.t0) / r.life;
        if (k >= 1) {
          rings.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.r0 + (r.r1 - r.r0) * (1 - Math.pow(1 - k, 3)), 0, TAU);
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = `rgba(${LIME},${((1 - k) * 0.85).toFixed(3)})`;
        ctx.stroke();
      }
    };

    /** A click on empty space: a shockwave, and current sent both ways down the nearest traces. */
    const inject = (x: number, y: number) => {
      const now = performance.now();
      rings.push({ x, y, t0: now, r0: 4, r1: 64, life: 720 });
      const near: { t: Trace; d: number; s: number }[] = [];
      for (const t of board.traces) {
        const [x0, y0, x1, y1] = t.box;
        if (x < x0 - 150 || x > x1 + 150 || y < y0 - 150 || y > y1 + 150) continue;
        const n = nearestOn(t, x, y);
        if (n.d < 150) near.push({ t, ...n });
      }
      near.sort((m, n) => m.d - n.d);
      for (const n of near.slice(0, 5))
        for (const dir of [1, -1] as const)
          pulses.push({ t: n.t, s: n.s, from: n.s, dir, v: 260 + Math.random() * 140, tail: 50 + Math.random() * 40, hit: false });
    };

    let raf = 0;
    let last = performance.now();
    let lastDraw = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!fine && now - lastDraw < 30) return; // touch devices: ~30 fps is plenty, and kinder to batteries
      if (!introDone && introAt < 0) return; // waiting for the boot screen
      lastDraw = now;

      if (!introDone) {
        lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        lctx.clearRect(0, 0, W, H);
        if (drawIntro(lctx, now - introAt)) {
          introDone = true;
          drawBase();
          lctx.clearRect(0, 0, W, H);
        }
        return;
      }

      light += ((pointer.on && fine ? LIGHT : 0) - light) * Math.min(1, dt * 7);
      if (!reduced) {
        spawn(dt);
        step(dt, now);
      }
      const active = light > 1 || pulses.length > 0 || rings.length > 0;
      if (!active && !drewLast) return; // nothing moving: leave the canvas alone
      lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lctx.clearRect(0, 0, W, H);
      if (light > 1) drawLight(lctx);
      for (const p of pulses) drawPulse(lctx, p);
      drawRings(lctx, now);
      drewLast = active;
    };

    startRef.current = () => {
      if (introDone || introAt >= 0) return;
      if (reduced) {
        introDone = true;
        drawBase();
        return;
      }
      plan(); // the name has its final position now
      introAt = performance.now();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.on = true;
    };
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget) pointer.on = false; // left the window
    };
    const onBlur = () => (pointer.on = false);
    const onDown = (e: PointerEvent) => {
      if (!introDone || reduced) return;
      if (e.target instanceof Element && e.target.closest(UI)) return;
      inject(e.clientX, e.clientY);
    };

    // Past the hero the board steps back a little, so long reads stay calm.
    const hero = document.getElementById("top");
    const io = new IntersectionObserver(
      ([entry]) => wrap.classList.toggle("dim", !entry.isIntersecting),
      { rootMargin: "0px 0px -60% 0px" },
    );
    if (hero) io.observe(hero);

    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        // mobile URL bars nudge the height as you scroll: only re-route for real changes
        if (Math.abs(live.clientWidth - W) < 2 && Math.abs(live.clientHeight - H) < 90) return;
        build();
      }, 150);
    });

    build();
    ro.observe(live);
    raf = requestAnimationFrame(frame);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("blur", onBlur);
    document.addEventListener("mouseout", onOut);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      ro.disconnect();
      io.disconnect();
      startRef.current = null;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("mouseout", onOut);
    };
  }, []);

  useEffect(() => {
    if (booted) startRef.current?.();
  }, [booted]);

  return (
    <div className="circuit" ref={wrapRef} aria-hidden="true">
      <canvas ref={baseRef} />
      <canvas ref={liveRef} />
    </div>
  );
}
