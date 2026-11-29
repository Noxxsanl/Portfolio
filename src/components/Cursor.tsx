"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { hasFinePointer, prefersReducedMotion } from "@/lib/motion";

/** The reticle locks on over these. */
const TARGETS = "a, button, summary, input, textarea, label, [data-cursor]";

/**
 * A HUD reticle for mouse users: a dot, four corner brackets trailing it, and a coordinate
 * readout. Over anything clickable the brackets widen and turn lime ("lock"); an element with
 * `data-cursor-label` swaps the readout for its own text, and `data-cursor="scan"` hides the
 * brackets (the hero name draws its own lens). Touch devices and reduced motion keep the system
 * cursor.
 */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    const dot = root?.querySelector<HTMLElement>(".hud-dot");
    const ring = root?.querySelector<HTMLElement>(".hud-ring");
    const read = root?.querySelector<HTMLElement>(".hud-read");
    if (!root || !dot || !ring || !read || !hasFinePointer() || prefersReducedMotion()) return;

    const html = document.documentElement;
    const dotX = gsap.quickTo(dot, "x", { duration: 0.06, ease: "power3" });
    const dotY = gsap.quickTo(dot, "y", { duration: 0.06, ease: "power3" });
    const ringX = gsap.quickTo([ring, read], "x", { duration: 0.32, ease: "power3" });
    const ringY = gsap.quickTo([ring, read], "y", { duration: 0.32, ease: "power3" });
    let shown = false;
    let label: string | null = null;

    const coords = (x: number, y: number) =>
      `X ${String(Math.round(x)).padStart(4, "0")} · Y ${String(Math.round(y)).padStart(4, "0")}`;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!shown) {
        shown = true;
        gsap.set([dot, ring, read], { x: e.clientX, y: e.clientY });
        root.classList.add("on");
        html.setAttribute("data-hud", "");
      }
      dotX(e.clientX);
      dotY(e.clientY);
      ringX(e.clientX);
      ringY(e.clientY);
      if (!label) read.textContent = coords(e.clientX, e.clientY);
    };
    const onOver = (e: PointerEvent) => {
      const el = e.target instanceof Element ? e.target : null;
      const lock = !!el?.closest(TARGETS);
      root.classList.toggle("lock", lock);
      root.classList.toggle("scan", !!el?.closest("[data-cursor='scan']"));
      label = el?.closest<HTMLElement>("[data-cursor-label]")?.dataset.cursorLabel ?? (lock ? "LOCK ◉" : null);
      if (label) read.textContent = label;
    };
    const onDown = () => root.classList.add("down");
    const onUp = () => root.classList.remove("down");
    const onLeave = () => {
      shown = false;
      root.classList.remove("on");
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("pointerup", onUp);
    html.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
      html.removeEventListener("pointerleave", onLeave);
      html.removeAttribute("data-hud");
    };
  }, []);

  return (
    <div className="hud" ref={ref} aria-hidden="true">
      <div className="hud-ring">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="hud-dot" />
      <div className="hud-read" />
    </div>
  );
}
