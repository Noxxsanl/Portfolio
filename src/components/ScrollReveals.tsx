"use client";

import { useEffect } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * Every `.reveal` fades up the first time it scrolls into view; the motion itself is CSS
 * (`.reveal[data-in]`), this only flips the attribute. Elements that mount later — the project
 * cards a new filter brings in — are picked up as they appear and fade in the same way.
 *
 * Setting `data-reveals` on <html> also tells layout.tsx's failsafe that JS is alive, so it
 * doesn't un-hide the reveals early.
 */
export function ScrollReveals() {
  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute("data-reveals", "");
    if (prefersReducedMotion()) return () => html.removeAttribute("data-reveals"); // CSS shows everything

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-in", "");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    const watch = (root: ParentNode) => {
      for (const el of root.querySelectorAll(".reveal:not([data-in])")) io.observe(el);
    };
    watch(document);

    const mo = new MutationObserver((records) => {
      for (const record of records)
        for (const node of record.addedNodes) {
          if (!(node instanceof Element)) continue;
          if (node.matches(".reveal:not([data-in])")) io.observe(node);
          watch(node);
        }
    });
    mo.observe(document.getElementById("main") ?? document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      html.removeAttribute("data-reveals");
    };
  }, []);

  return null;
}
