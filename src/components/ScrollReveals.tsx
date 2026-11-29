"use client";

import { useEffect } from "react";
import { decodeText } from "@/lib/decode";
import { ScrollTrigger } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * Every `.reveal` outside the hero scans in the first time it scrolls into view, and any
 * `[data-decode]` label inside it decodes. The motion itself is CSS (`.reveal[data-in]`); this only
 * flips attributes. Hero reveals are played by <Hero> once the boot screen is gone.
 *
 * Setting `data-reveals` on <html> also tells globals.css that JS is alive, which switches off
 * the failsafe that would otherwise show hidden reveals after a few seconds.
 */
export function ScrollReveals() {
  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute("data-reveals", "");
    const stops: (() => void)[] = [];

    const io = prefersReducedMotion()
      ? null
      : new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              const el = entry.target as HTMLElement;
              el.setAttribute("data-in", "");
              io?.unobserve(el);
              el.querySelectorAll("[data-decode]").forEach((label, i) => {
                stops.push(decodeText(label, { delay: 120 + i * 110 }));
              });
            }
          },
          { rootMargin: "0px 0px -10% 0px" },
        );
    if (io) for (const el of document.querySelectorAll(".reveal")) if (!el.closest(".hero")) io.observe(el);

    // Opening a spec sheet changes the page height: let ScrollTrigger re-measure once it settles.
    let timer = 0;
    const onToggle = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 450);
    };
    document.addEventListener("toggle", onToggle, true); // toggle doesn't bubble: listen while capturing
    // Web fonts swapping in can shift the layout too.
    void document.fonts.ready.then(() => ScrollTrigger.refresh());

    return () => {
      io?.disconnect();
      clearTimeout(timer);
      stops.forEach((stop) => stop());
      document.removeEventListener("toggle", onToggle, true);
      html.removeAttribute("data-reveals");
    };
  }, []);

  return null;
}
