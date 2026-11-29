"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * The timeline's rail. As the list scrolls past the 62% line of the screen, a lit signal runs
 * down it (--p, 0–1) and each release's node powers on (`data-lit`) as the signal reaches it.
 */
export function SignalLog({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = ref.current;
    if (!list) return;
    const entries = [...list.querySelectorAll<HTMLElement>(".log-entry")];
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.62;
      const box = list.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (line - box.top) / box.height));
      list.style.setProperty("--p", p.toFixed(4));
      for (const entry of entries) entry.toggleAttribute("data-lit", entry.getBoundingClientRect().top + 12 < line);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <ol className="log" ref={ref}>
      {children}
    </ol>
  );
}
