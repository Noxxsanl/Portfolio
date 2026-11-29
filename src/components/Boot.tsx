"use client";

import { useEffect, useState } from "react";
import { boot } from "@/content/site";
import { useBoot } from "./Providers";

/** How long the checks take to run, in ms. Any key or click skips ahead. */
const DURATION = 1450;
/** The exit animation, in ms (see #boot[data-phase="exit"] in globals.css). */
const EXIT = 620;

/**
 * BIOS-style boot screen. It only shows when the inline script in app/layout.tsx set
 * `data-boot` on <html>: once per browser session, never with reduced motion, never without JS.
 * While it is up, globals.css locks the page scroll (with a CSS failsafe in case JS dies).
 */
export function Boot() {
  const { markBooted } = useBoot();
  const [shown, setShown] = useState(0);
  const [pct, setPct] = useState(0);
  const [phase, setPhase] = useState<"run" | "exit" | "done">("run");

  useEffect(() => {
    const html = document.documentElement;
    // Not booting this time — or hydration came so late that the failsafe already hid the screen.
    if (!html.hasAttribute("data-boot") || performance.now() > 5000) {
      html.removeAttribute("data-boot");
      markBooted();
      return;
    }

    const checks = boot.checks.length;
    const start = performance.now();
    let raf = 0;
    let exitTimer = 0;
    let ended = false;

    const end = () => {
      if (ended) return;
      ended = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
      setShown(checks);
      setPct(100);
      setPhase("exit");
      markBooted(); // the hero starts while the screen collapses
      try {
        sessionStorage.setItem("nx-booted", "1");
      } catch {}
      exitTimer = window.setTimeout(() => {
        html.removeAttribute("data-boot");
        setPhase("done");
      }, EXIT);
    };

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION);
      setPct(Math.round((1 - Math.pow(1 - t, 2.2)) * 100));
      setShown(Math.min(checks, Math.floor(t * (checks + 1))));
      if (t >= 1) end();
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const skip = (e: Event) => {
      if (e instanceof KeyboardEvent && (e.metaKey || e.ctrlKey || e.altKey)) return;
      end();
    };
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(exitTimer);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, [markBooted]);

  if (phase === "done") return null;

  return (
    <div id="boot" data-phase={phase} aria-hidden="true">
      <div className="boot-inner">
        <p className="boot-title">
          <span>{boot.title}</span>
          <span>{boot.copyright}</span>
        </p>
        <ul className="boot-checks">
          {boot.checks.map(([key, value], i) => (
            <li key={key} data-on={i < shown || undefined}>
              <span className="k">{key}</span>
              <span className="lead" />
              <span className="v">{value}</span>
              <span className="ok">[ OK ]</span>
            </li>
          ))}
        </ul>
        <div className="boot-bar">
          <i style={{ transform: `scaleX(${pct / 100})` }} />
        </div>
        <p className="boot-foot">
          <span>
            &gt; {pct === 100 ? boot.ready : `${boot.loading}…`}
            <span className="caret" />
          </span>
          <span className="boot-pct">{pct}%</span>
        </p>
        <p className="boot-skip">{boot.skip}</p>
      </div>
    </div>
  );
}
