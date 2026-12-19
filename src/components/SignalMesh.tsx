"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";

type Device = { ox: number; oy: number; x: number; y: number; r: number; hub: boolean; phase: number; ping: number };
type Packet = { from: number; to: number; t: number; hops: number };
type Ripple = { x: number; y: number; age: number; hit: Set<number> };

const NEIGHBOURS = 3; // each device is wired to this many of its nearest neighbours
const SPEED = 90; // px per second along a wire
const TRAIL = 46; // px of fading trail behind a packet
const RIPPLE_SPEED = 170; // px per second
const RIPPLE_LIFE = 1.8; // seconds
const POINTER_REACH = 190; // px: the pointer wires itself to devices this close

/**
 * The hero's backdrop: a small IoT mesh. Devices sit on an even scatter, each wired to its nearest
 * neighbours. Packets hop from device to device with a short fading trail, and a device pings (a
 * ring that widens and fades) when one arrives. Every few seconds a hub broadcasts a ripple that
 * wakes the devices it passes. The mouse joins the mesh as one more device; a click or tap on the
 * background broadcasts from where it lands. Everything thins out behind the text in the middle
 * and towards the bottom edge. Paused off screen and in background tabs; for visitors who prefer
 * reduced motion it is drawn once and stays still.
 */
export function SignalMesh() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;

    const still = prefersReducedMotion();
    let w = 0;
    let h = 0;
    let devices: Device[] = [];
    let wires: [number, number][] = [];
    let near: number[][] = [];
    let packets: Packet[] = [];
    let ripples: Ripple[] = [];
    let pointer: { x: number; y: number } | null = null;
    let raf = 0;
    let last = 0;
    let clock = 0;
    let nextPacket = 0;
    let nextRipple = 2.5;
    let onScreen = true;

    // How strongly to draw at (x, y): faint inside an ellipse around the text column and under the
    // menu bar, fading out towards the bottom edge, full strength elsewhere.
    const presence = (x: number, y: number) => {
      const dx = (x - w / 2) / (w < 640 ? w * 0.5 : Math.min(w * 0.3, 400)); // phones: the text spans the width
      const dy = (y - h * 0.5) / (h * 0.42);
      const d = Math.min(1, dx * dx + dy * dy);
      const middle = 0.14 + 0.86 * d * d * (3 - 2 * d);
      const top = Math.min(1, Math.max(0.12, (y - 24) / 96));
      const bottom = y > h * 0.72 ? Math.max(0, 1 - (y - h * 0.72) / (h * 0.28)) : 1;
      return middle * top * bottom;
    };

    const seed = () => {
      const count = Math.round(Math.min(80, Math.max(22, (w * h) / 17000)));
      const gap = Math.sqrt((w * h) / count) * 0.62;
      devices = [];
      for (let tries = 0; devices.length < count && tries < count * 60; tries++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        if (devices.some((d) => (d.ox - x) ** 2 + (d.oy - y) ** 2 < gap * gap)) continue;
        devices.push({
          ox: x,
          oy: y,
          x,
          y,
          r: 1.4 + Math.random() * 1.1,
          hub: Math.random() < 0.14,
          phase: Math.random() * Math.PI * 2,
          ping: 0,
        });
      }
      // wire each device to its nearest neighbours, never across a wide empty stretch
      const reach = (gap * 2.4) ** 2;
      const seen = new Set<number>();
      wires = [];
      near = devices.map(() => []);
      devices.forEach((a, i) => {
        devices
          .map((b, j) => ({ j, d: (b.ox - a.ox) ** 2 + (b.oy - a.oy) ** 2 }))
          .filter(({ j, d }) => j !== i && d < reach)
          .sort((p, q) => p.d - q.d)
          .slice(0, NEIGHBOURS)
          .forEach(({ j }) => {
            const key = Math.min(i, j) * 1000 + Math.max(i, j);
            if (seen.has(key)) return;
            seen.add(key);
            wires.push([i, j]);
            near[i].push(j);
            near[j].push(i);
          });
      });
      packets = [];
      ripples = [];
    };

    const line = (x1: number, y1: number, x2: number, y2: number) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };
    const dot = (x: number, y: number, r: number) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = "round";

      ctx.lineWidth = 1;
      for (const [i, j] of wires) {
        const a = devices[i];
        const b = devices[j];
        const alpha = 0.22 * presence((a.x + b.x) / 2, (a.y + b.y) / 2);
        if (alpha < 0.01) continue;
        ctx.strokeStyle = `rgba(59,130,246,${alpha.toFixed(3)})`;
        line(a.x, a.y, b.x, b.y);
      }

      if (pointer) {
        const { x, y } = pointer;
        const k = Math.max(0.3, presence(x, y));
        devices
          .map((d, i) => ({ i, d: Math.hypot(d.x - x, d.y - y) }))
          .filter(({ d }) => d < POINTER_REACH)
          .sort((p, q) => p.d - q.d)
          .slice(0, 3)
          .forEach(({ i, d }) => {
            ctx.strokeStyle = `rgba(37,99,235,${((1 - d / POINTER_REACH) * 0.5 * k).toFixed(3)})`;
            line(x, y, devices[i].x, devices[i].y);
          });
        ctx.fillStyle = `rgba(37,99,235,${(0.6 * k).toFixed(3)})`;
        dot(x, y, 2.4);
        ctx.fill();
      }

      ctx.lineWidth = 1.2;
      for (const r of ripples) {
        ctx.strokeStyle = `rgba(14,165,233,${((1 - r.age / RIPPLE_LIFE) * 0.3).toFixed(3)})`;
        dot(r.x, r.y, r.age * RIPPLE_SPEED);
        ctx.stroke();
      }

      ctx.lineWidth = 1.8;
      for (const p of packets) {
        const a = devices[p.from];
        const b = devices[p.to];
        const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        const t0 = Math.max(0, p.t - TRAIL / len);
        const x = a.x + (b.x - a.x) * p.t;
        const y = a.y + (b.y - a.y) * p.t;
        const x0 = a.x + (b.x - a.x) * t0;
        const y0 = a.y + (b.y - a.y) * t0;
        const k = presence(x, y);
        const trail = ctx.createLinearGradient(x0, y0, x, y);
        trail.addColorStop(0, "rgba(14,165,233,0)");
        trail.addColorStop(1, `rgba(37,99,235,${(0.7 * k).toFixed(3)})`);
        ctx.strokeStyle = trail;
        line(x0, y0, x, y);
        ctx.fillStyle = `rgba(37,99,235,${(0.95 * k).toFixed(3)})`;
        dot(x, y, 2.3);
        ctx.fill();
      }

      for (const d of devices) {
        const k = presence(d.x, d.y);
        if (d.ping > 0) {
          ctx.lineWidth = 1.2;
          ctx.strokeStyle = `rgba(14,165,233,${(d.ping * 0.55 * k).toFixed(3)})`;
          dot(d.x, d.y, d.r + 3 + (1 - d.ping) * 16);
          ctx.stroke();
        }
        if (d.hub) {
          ctx.lineWidth = 1.4;
          ctx.fillStyle = "#fff";
          ctx.strokeStyle = `rgba(37,99,235,${(0.6 * k).toFixed(3)})`;
          dot(d.x, d.y, 3.6);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(59,130,246,${((0.5 + d.ping * 0.4) * k).toFixed(3)})`;
          dot(d.x, d.y, d.r);
          ctx.fill();
        }
      }
    };

    const broadcast = (x: number, y: number) => ripples.push({ x, y, age: 0, hit: new Set() });

    // A packet leaves from one end of a random wire.
    const send = () => {
      if (!wires.length) return;
      const [i, j] = wires[Math.floor(Math.random() * wires.length)];
      packets.push(Math.random() < 0.5 ? { from: i, to: j, t: 0, hops: 0 } : { from: j, to: i, t: 0, hops: 0 });
    };

    const step = (dt: number) => {
      clock += dt;
      for (const d of devices) {
        d.x = d.ox + Math.sin(clock * 0.4 + d.phase) * 5;
        d.y = d.oy + Math.cos(clock * 0.33 + d.phase * 1.7) * 5;
        d.ping = Math.max(0, d.ping - dt / 1.3);
      }
      if (clock >= nextPacket && packets.length < Math.max(4, devices.length / 5)) {
        send();
        nextPacket = clock + 0.35 + Math.random() * 0.6;
      }
      if (clock >= nextRipple) {
        const hubs = devices.filter((d) => d.hub);
        const from = hubs[Math.floor(Math.random() * hubs.length)];
        if (from) broadcast(from.x, from.y);
        nextRipple = clock + 5 + Math.random() * 4;
      }
      // a packet that arrives pings its device, then usually hops on to a neighbour (not back)
      packets = packets.flatMap((p) => {
        const a = devices[p.from];
        const b = devices[p.to];
        p.t += (dt * SPEED) / (Math.hypot(b.x - a.x, b.y - a.y) || 1);
        if (p.t < 1) return [p];
        b.ping = 1;
        const onward = near[p.to].filter((j) => j !== p.from);
        if (p.hops >= 5 || !onward.length || Math.random() < 0.3) return [];
        return [{ from: p.to, to: onward[Math.floor(Math.random() * onward.length)], t: 0, hops: p.hops + 1 }];
      });
      // a ripple's front wakes each device as it passes over it
      ripples = ripples.filter((r) => {
        r.age += dt;
        const radius = r.age * RIPPLE_SPEED;
        devices.forEach((d, i) => {
          if (r.hit.has(i) || Math.abs(Math.hypot(d.x - r.x, d.y - r.y) - radius) > 10) return;
          r.hit.add(i);
          d.ping = Math.max(d.ping, 0.7);
        });
        return r.age < RIPPLE_LIFE;
      });
    };

    const frame = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      step(dt);
      draw();
      raf = requestAnimationFrame(frame);
    };
    const play = () => {
      if (still || !onScreen || document.hidden || raf) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const pause = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    // Size the bitmap to the element (sharp on high-DPI screens). A small change (fonts settling,
    // a scrollbar) stretches the mesh to fit; a big one scatters a fresh mesh.
    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (Math.abs(width - w) < 1 && Math.abs(height - h) < 1) return;
      const sx = w ? width / w : 0;
      const sy = h ? height / h : 0;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const stretch = devices.length > 0 && sx > 0.85 && sx < 1.18 && sy > 0.85 && sy < 1.18;
      w = width;
      h = height;
      if (stretch) {
        for (const d of devices) {
          d.ox *= sx;
          d.oy *= sy;
          d.x *= sx;
          d.y *= sy;
        }
      } else seed();
      draw();
    };

    const local = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") pointer = local(e);
    };
    const onLeave = () => {
      pointer = null;
    };
    // A click or tap on the background: the nearest device fires packets at all its neighbours
    // and a broadcast spreads from the spot.
    const onDown = (e: PointerEvent) => {
      if (!(e.target instanceof Element) || e.target.closest("a, button")) return;
      const { x, y } = local(e);
      broadcast(x, y);
      let best = -1;
      let bestD = Infinity;
      devices.forEach((d, i) => {
        const dd = (d.x - x) ** 2 + (d.y - y) ** 2;
        if (dd < bestD) {
          bestD = dd;
          best = i;
        }
      });
      if (best < 0) return;
      devices[best].ping = 1;
      for (const j of near[best]) packets.push({ from: best, to: j, t: 0, hops: 2 });
    };

    const sizeWatch = new ResizeObserver(resize);
    sizeWatch.observe(canvas);
    const viewWatch = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) play();
      else pause();
    });
    viewWatch.observe(canvas);
    const onVisibility = () => (document.hidden ? pause() : play());
    document.addEventListener("visibilitychange", onVisibility);
    if (!still) {
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerleave", onLeave);
      host.addEventListener("pointerdown", onDown);
    }

    return () => {
      pause();
      sizeWatch.disconnect();
      viewWatch.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return <canvas ref={ref} className="mesh" aria-hidden="true" />;
}
