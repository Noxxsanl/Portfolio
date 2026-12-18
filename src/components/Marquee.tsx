"use client";

import { Fragment, useEffect, useRef, type ReactNode } from "react";
import { portfolio } from "@/content";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

/** The lime tape: the six layers of the stack, silicon to user. */
const BUS = portfolio.layers.columns.map((c) => c.short);

/** Base drift in px/s; scrolling adds up to BOOST times more. */
const SPEED = 60;
const BOOST = 5;

/**
 * Two crossed tapes between the hero and the work: a lime data bus of the six layers, and a
 * telemetry feed of real numbers under it. They drift on their own; scrolling whips them faster, skews them, and
 * flips their direction with the scroll's.
 */
export function Marquee() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;
    const tapes = [...root.querySelectorAll<HTMLElement>(".bus-track")].map((track, i) => ({
      track,
      x: 0,
      way: i % 2 ? 1 : -1, // the tapes run in opposite directions
      half: 0,
    }));
    // Each track holds its content twice, so wrapping x over one half loops seamlessly.
    const measure = () => tapes.forEach((t) => (t.half = t.track.scrollWidth / 2));
    measure();
    const ro = new ResizeObserver(measure);
    tapes.forEach((t) => ro.observe(t.track));

    let velocity = 0;
    let heading = 1;
    let skew = 0;
    const st = ScrollTrigger.create({ onUpdate: (self) => (velocity = self.getVelocity()) });

    const tick = (_time: number, deltaMs: number) => {
      if (Math.abs(velocity) > 30) heading = Math.sign(velocity);
      const boost = Math.min(Math.abs(velocity) / 900, BOOST);
      velocity *= 0.92; // scroll events stop when scrolling does, so let it fade
      skew += (gsap.utils.clamp(-8, 8, -velocity / 280) - skew) * 0.1;
      for (const t of tapes) {
        t.x += t.way * heading * SPEED * (1 + boost) * (deltaMs / 1000);
        const x = gsap.utils.wrap(-t.half, 0, t.x);
        t.track.style.transform = `translate3d(${x.toFixed(1)}px,0,0) skewX(${skew.toFixed(2)}deg)`;
      }
    };

    let running = false;
    const io = new IntersectionObserver((entries) => {
      const visible = entries[entries.length - 1].isIntersecting;
      if (visible && !running) gsap.ticker.add(tick);
      if (!visible && running) gsap.ticker.remove(tick);
      running = visible;
    });
    io.observe(root);

    return () => {
      io.disconnect();
      gsap.ticker.remove(tick);
      st.kill();
      ro.disconnect();
    };
  }, []);

  return (
    <div className="bus" ref={ref} aria-hidden="true">
      <div className="bus-band bus-lime">
        <div className="bus-track">
          <Words words={BUS} mark={<ChipMark />} />
          <Words words={BUS} mark={<ChipMark />} />
        </div>
      </div>
      <div className="bus-band bus-dark">
        <div className="bus-track">
          <Words words={portfolio.highlights} mark={<span className="bus-sep">{"//"}</span>} />
          <Words words={portfolio.highlights} mark={<span className="bus-sep">{"//"}</span>} />
        </div>
      </div>
    </div>
  );
}

/** One half of a track: the words three times over, so a half is always wider than the screen. */
function Words({ words, mark }: { words: string[]; mark: ReactNode }) {
  return [0, 1, 2].map((round) =>
    words.map((word) => (
      <Fragment key={`${round}-${word}`}>
        <span className="bus-word">{word}</span>
        {mark}
      </Fragment>
    )),
  );
}

function ChipMark() {
  return (
    <svg className="bus-chip" viewBox="0 0 24 24">
      <rect x="6.5" y="6.5" width="11" height="11" rx="1.5" />
      <path d="M9.5 2.5v4M14.5 2.5v4M9.5 17.5v4M14.5 17.5v4M2.5 9.5h4M2.5 14.5h4M17.5 9.5h4M17.5 14.5h4" />
    </svg>
  );
}
