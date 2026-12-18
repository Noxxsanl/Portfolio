"use client";

import { Fragment, useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * Text whose words light up one after another as it scrolls through the viewport, like it is
 * being read aloud. A word wrapped in *stars* gets the candy gradient. Put it inside a heading.
 */
export function ScrubText({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll(".w"),
        { opacity: 0.14 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.1,
          scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 52%", scrub: 0.6 },
        },
      );
    });
    return () => ctx.revert();
  }, []);

  return (
    <span className="scrub" ref={ref}>
      {words(text).map(({ word, lit }, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span className="w">{lit ? <span className="hl">{word}</span> : word}</span>
        </Fragment>
      ))}
    </span>
  );
}

/** Splits on spaces; a *starred run* — one word or several — comes back flagged, stars removed. */
function words(text: string) {
  let lit = false;
  return text.split(" ").map((raw) => {
    let word = raw;
    const opens = word.startsWith("*");
    if (opens) word = word.slice(1);
    const closes = word.endsWith("*");
    if (closes) word = word.slice(0, -1);
    const on = lit || opens;
    lit = on && !closes;
    return { word, lit: on };
  });
}
