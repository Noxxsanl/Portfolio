"use client";

import { useEffect } from "react";
import { gsap } from "@/lib/gsap";
import { hasFinePointer, prefersReducedMotion } from "@/lib/motion";

/**
 * Elements marked `data-magnetic` lean toward the cursor while it is over them and spring back with
 * a little wobble when it leaves. The value sets the pull (default 0.3 = 30% of the way). Uses the
 * `translate` property, so it stacks with any `transform` the element already has.
 */
export function Magnetics() {
  useEffect(() => {
    if (!hasFinePointer() || prefersReducedMotion()) return;
    const items = gsap.utils.toArray<HTMLElement>("[data-magnetic]").map((el) => ({
      el,
      pull: Number(el.dataset.magnetic) || 0.3,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      tx: 0,
      ty: 0,
    }));

    const unbind = items.map((it) => {
      const move = (e: PointerEvent) => {
        // measure from the resting position, not the displaced one
        const r = it.el.getBoundingClientRect();
        it.tx = (e.clientX - (r.left - it.x + r.width / 2)) * it.pull;
        it.ty = (e.clientY - (r.top - it.y + r.height / 2)) * it.pull;
      };
      const leave = () => {
        it.tx = 0;
        it.ty = 0;
      };
      it.el.addEventListener("pointermove", move);
      it.el.addEventListener("pointerleave", leave);
      return () => {
        it.el.removeEventListener("pointermove", move);
        it.el.removeEventListener("pointerleave", leave);
        it.el.style.translate = "";
      };
    });

    // a damped spring per element: slightly underdamped, so it overshoots like jelly
    const tick = () => {
      for (const it of items) {
        it.vx = (it.vx + (it.tx - it.x) * 0.16) * 0.74;
        it.vy = (it.vy + (it.ty - it.y) * 0.16) * 0.74;
        const moving = Math.abs(it.vx) + Math.abs(it.vy) + Math.abs(it.tx - it.x) + Math.abs(it.ty - it.y);
        if (moving < 0.02) continue;
        it.x += it.vx;
        it.y += it.vy;
        it.el.style.translate = `${it.x.toFixed(2)}px ${it.y.toFixed(2)}px`;
      }
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      unbind.forEach((off) => off());
    };
  }, []);

  return null;
}
