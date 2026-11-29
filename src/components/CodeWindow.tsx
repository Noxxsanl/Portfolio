"use client";

import { useEffect, useMemo, useState } from "react";
import { firmware } from "@/content/site";
import { highlight, type Token } from "@/lib/highlight";
import { prefersReducedMotion } from "@/lib/motion";

/** Characters typed per second, and the extra pause at the end of each line (ms). */
const CPS = 150;
const LINE_PAUSE = 55;

/**
 * An editor window with the firmware snippet from content/site.tsx. When `play` turns true the
 * code types itself out; an invisible copy underneath holds the final size, so nothing reflows.
 */
export function CodeWindow({ play }: { play: boolean }) {
  const lines = useMemo(() => highlight(firmware.code), []);
  /** How many characters are showing; null = all of them (server render, reduced motion, done). */
  const [typed, setTyped] = useState<number | null>(null);

  useEffect(() => {
    if (!play || prefersReducedMotion()) return;
    // Each line's length, so the timeline can hold for a beat at line ends like a real typist.
    const lengths = lines.map((l) => l.reduce((n, t) => n + t.text.length, 0) + 1);
    const total = lengths.reduce((a, b) => a + b, 0);
    let raf = 0;
    let start = 0;
    const tick = (now: number) => {
      start ||= now;
      let budget = ((now - start) / 1000) * CPS;
      let shown = 0;
      for (const len of lengths) {
        if (budget <= len) {
          shown += Math.max(0, Math.floor(budget));
          budget = -1;
          break;
        }
        shown += len;
        budget -= len + (LINE_PAUSE / 1000) * CPS;
      }
      if (budget >= 0 || shown >= total) {
        setTyped(null);
        return;
      }
      setTyped(shown);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [play, lines]);

  return (
    <div className="panel code-win">
      <div className="win-head">
        <span className="dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="win-title">{firmware.file}</span>
        <span className="win-meta" aria-hidden="true">
          UTF-8 · C
        </span>
      </div>
      <div className="code-stack">
        {/* the full code: sets the size, and is what screen readers and copy-paste get */}
        <pre className="code" data-sizer={typed !== null || undefined}>
          <Code lines={lines} limit={null} />
          <span className="caret" aria-hidden="true" />
        </pre>
        {typed !== null && (
          <pre className="code code-typing" aria-hidden="true">
            <Code lines={lines} limit={typed} />
            <span className="caret" />
          </pre>
        )}
      </div>
    </div>
  );
}

/** Renders highlighted lines, cut off after `limit` characters (newlines count as one). */
function Code({ lines, limit }: { lines: Token[][]; limit: number | null }) {
  let left = limit ?? Infinity;
  const out = [];
  for (let n = 0; n < lines.length && left > 0; n++) {
    const parts = [];
    for (let i = 0; i < lines[n].length && left > 0; i++) {
      const { kind, text } = lines[n][i];
      const shown = text.slice(0, left);
      left -= shown.length;
      parts.push(
        kind === "plain" ? shown : (
          <span key={i} className={`tk-${kind}`}>
            {shown}
          </span>
        ),
      );
    }
    out.push(
      <span key={n} className="code-line">
        {parts}
        {n < lines.length - 1 && left-- > 0 ? "\n" : null}
      </span>,
    );
  }
  return out;
}
