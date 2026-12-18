"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { hasFinePointer, prefersReducedMotion } from "@/lib/motion";

const GLYPHS = "01<>/\\#%&*+=$ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/**
 * The big hero name. When `play` turns true it decodes out of random glyphs; then an x-ray lens
 * sweeps across it once, showing the "chassis" under the skin — the same letters as wireframe
 * over a grid. With a mouse, the lens follows the cursor whenever it is over the name.
 */
export function XrayName({ lines, play }: { lines: string[]; play: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [shown, setShown] = useState(lines);
  const [ready, setReady] = useState(false);

  // Decode: each line resolves left to right, the second starting a beat after the first.
  useEffect(() => {
    if (!play) return;
    let raf = 0;
    const start = performance.now();
    const DUR = 900;
    const tick = (now: number) => {
      const t = (now - start) / DUR;
      if (t >= 1 || prefersReducedMotion()) {
        setShown(lines);
        setReady(true);
        return;
      }
      setShown(
        lines.map((line, n) => {
          const k = Math.max(0, Math.min(1, (t - n * 0.18) * 1.3));
          const locked = Math.floor(line.length * k);
          let out = line.slice(0, locked);
          for (let i = locked; i < line.length; i++)
            out += line[i] === " " || Math.random() < 0.2 ? line[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
          return out;
        }),
      );
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [play, lines]);

  useLens(ref, ready);
  useFit(ref, ready);

  const label = lines.join(" ");
  // Size the name from its column, not the window: the longest line gets ~0.66em per character,
  // so it fills the column without running under the code window (globals.css clamps the result).
  const longest = Math.max(...lines.map((l) => [...l.normalize("NFC")].length));
  const fit = { "--name-fit": `calc(100cqi / ${(longest * 0.66).toFixed(2)})` } as CSSProperties;
  return (
    <h1 className="name" ref={ref} style={fit} aria-label={label} data-cursor="scan" data-cursor-label="SCAN ◎">
      {shown.map((line, i) => (
        <span key={i} className="name-line" aria-hidden="true">
          {line}
        </span>
      ))}
      <span className="xray" data-text={lines.join("\n")} aria-hidden="true" />
      <span className="lens" aria-hidden="true">
        <span className="lens-tag">X-RAY</span>
      </span>
    </h1>
  );
}

/**
 * Safety net for names with unusually wide letters: if the widest line still overflows its column
 * once the real font has loaded, shrink the type until it fits. For most names the CSS sizing is
 * already right and this never touches anything.
 */
function useFit(ref: RefObject<HTMLHeadingElement | null>, settled: boolean) {
  useEffect(() => {
    const h1 = ref.current;
    const column = h1?.parentElement;
    if (!h1 || !column) return;
    let width = -1;
    const fit = () => {
      if (column.clientWidth === width) return; // only widths matter; ignore height changes
      width = column.clientWidth;
      h1.style.removeProperty("font-size");
      // Measure the text lines, not the <h1>: its lens and x-ray layer reach past the letters.
      const need = Math.max(...[...h1.querySelectorAll<HTMLElement>(".name-line")].map((l) => l.scrollWidth));
      if (need > width) {
        const size = parseFloat(getComputedStyle(h1).fontSize);
        h1.style.fontSize = `${Math.floor((size * width) / need)}px`;
      }
    };
    fit();
    void document.fonts.ready.then(() => {
      width = -1; // the real font can be wider than the fallback: measure again
      fit();
    });
    const ro = new ResizeObserver(fit);
    ro.observe(column);
    return () => {
      ro.disconnect();
      h1.style.removeProperty("font-size");
    };
  }, [ref, settled]); // measure again once the decode has settled on the real letters
}

/**
 * Drives the lens through CSS variables on the <h1>: --lx/--ly (centre), --lr (radius) and
 * --lo (ring opacity). One automatic sweep first, then it follows the mouse while it's over the name.
 */
function useLens(ref: RefObject<HTMLHeadingElement | null>, enabled: boolean) {
  useEffect(() => {
    const h1 = ref.current;
    if (!h1 || !enabled || prefersReducedMotion()) return;
    const fine = hasFinePointer();
    let w = 0;
    let h = 0;
    let R = 90;
    const measure = () => {
      w = h1.offsetWidth;
      h = h1.offsetHeight;
      R = Math.max(52, Math.min(118, parseFloat(getComputedStyle(h1).fontSize) * 0.66));
    };
    measure();

    let mode: "sweep" | "idle" | "hover" = "sweep";
    let x = -R;
    let y = h / 2;
    let r = 0;
    let tx = x;
    let ty = y;
    let tr = 0;
    let shown = "";
    const t0 = performance.now();
    const SWEEP = 1800;

    const write = () => {
      const key = `${x.toFixed(1)}|${y.toFixed(1)}|${r.toFixed(1)}`;
      if (key === shown) return;
      shown = key;
      h1.style.setProperty("--lx", `${x.toFixed(1)}px`);
      h1.style.setProperty("--ly", `${y.toFixed(1)}px`);
      h1.style.setProperty("--lr", `${r.toFixed(1)}px`);
      h1.style.setProperty("--lo", Math.min(1, r / 24).toFixed(2));
    };

    let raf = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (mode === "sweep") {
        const t = (now - t0) / SWEEP;
        if (t >= 1) {
          mode = "idle";
          tr = 0;
        } else {
          const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
          x = -R * 0.3 + (w + R * 0.6) * e;
          y = h * (0.5 + Math.sin(t * Math.PI * 2) * 0.12);
          r = R * Math.sin(Math.min(1, t * 1.08) * Math.PI);
          tx = x;
          ty = y;
          write();
          return;
        }
      }
      x += (tx - x) * 0.22;
      y += (ty - y) * 0.22;
      r += (tr - r) * 0.16;
      if (tr === 0 && r < 0.4) r = 0;
      write();
    };
    raf = requestAnimationFrame(tick);

    const onMove = (e: PointerEvent) => {
      if (!fine || e.pointerType !== "mouse") return;
      const b = h1.getBoundingClientRect();
      tx = e.clientX - b.left;
      ty = e.clientY - b.top;
      if (mode === "idle" && r === 0) {
        x = tx; // appear under the cursor rather than gliding in from the last spot
        y = ty;
      }
      if (mode !== "sweep") mode = "hover";
      tr = R;
    };
    const onLeave = () => {
      if (mode === "hover") mode = "idle";
      tr = 0;
    };
    h1.addEventListener("pointermove", onMove);
    h1.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      h1.removeEventListener("pointermove", onMove);
      h1.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", measure);
      for (const p of ["--lx", "--ly", "--lr", "--lo"]) h1.style.removeProperty(p);
    };
  }, [ref, enabled]);
}
