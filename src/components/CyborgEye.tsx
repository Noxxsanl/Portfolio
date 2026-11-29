"use client";

import { useEffect, useRef } from "react";
import { hasFinePointer, prefersReducedMotion } from "@/lib/motion";

/**
 * The stand-in avatar: an optical sensor whose iris tracks the cursor and blinks now and then.
 * Set `hero.avatar` in content/site.tsx to show a photo instead.
 */
export function CyborgEye() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !hasFinePointer() || prefersReducedMotion()) return;
    let raf = 0;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, d / 220); // looks further off-centre the further away you are
      tx = (dx / d) * 4.2 * reach;
      ty = (dy / d) * 2.6 * reach;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const tick = () => {
      raf = 0;
      x += (tx - x) * 0.2;
      y += (ty - y) * 0.2;
      el.style.setProperty("--ix", `${x.toFixed(2)}px`);
      el.style.setProperty("--iy", `${y.toFixed(2)}px`);
      if (Math.abs(tx - x) + Math.abs(ty - y) > 0.05) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <span className="avatar eye" ref={ref} aria-hidden="true">
      <svg viewBox="0 0 48 48">
        <g className="eye-lid">
          <path className="eye-shape" d="M7 24c5.5-7.5 11-11 17-11s11.5 3.5 17 11c-5.5 7.5-11 11-17 11S12.5 31.5 7 24Z" />
          <g className="eye-iris">
            <circle cx="24" cy="24" r="7" className="iris" />
            <circle cx="24" cy="24" r="4.2" className="iris-ring" />
            <circle cx="24" cy="24" r="2.2" className="pupil" />
            <circle cx="26.2" cy="21.8" r="0.9" className="glint" />
          </g>
        </g>
      </svg>
    </span>
  );
}
