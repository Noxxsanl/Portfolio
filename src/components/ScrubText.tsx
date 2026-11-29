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
      {text.split(" ").map((word, i) => {
        const starred = word.length > 2 && word.startsWith("*") && word.endsWith("*");
        return (
          <Fragment key={i}>
            {i > 0 && " "}
            <span className="w">{starred ? <span className="hl">{word.slice(1, -1)}</span> : word}</span>
          </Fragment>
        );
      })}
    </span>
  );
}
