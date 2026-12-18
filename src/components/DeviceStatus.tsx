"use client";

import { useEffect, useState } from "react";
import { device } from "@/content/ui";

/** One heartbeat on a 60-unit-wide strip, baseline at y = 14: P wave, QRS spike, T wave. */
const BEAT = "h12q3-4 6 0h6l2 2.5 2.5-14.5 2.5 17 2-5h5q4-5.5 8 0h14";
/** Four beats: the strip is twice as wide as the window and slides left by half, forever. */
const ECG = `M0 14${BEAT.repeat(4)}`;

const hms = (s: number) =>
  [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, "0")).join(":");

/**
 * The live panel under the code window: static rows from content/ui.ts, an uptime clock that
 * counts from page load, and the human half of the device — an ECG trace with a drifting BPM.
 */
export function DeviceStatus() {
  const [uptime, setUptime] = useState(device.uptimeStart);
  const [bpm, setBpm] = useState(device.bpm);

  useEffect(() => {
    const t0 = performance.now();
    const clock = setInterval(() => setUptime(device.uptimeStart + Math.floor((performance.now() - t0) / 1000)), 1000);
    const heart = setInterval(() => {
      setBpm((b) => Math.max(device.bpm - 3, Math.min(device.bpm + 4, b + (Math.random() < 0.5 ? -1 : 1))));
    }, 2400);
    return () => {
      clearInterval(clock);
      clearInterval(heart);
    };
  }, []);

  return (
    <section className="panel status" aria-label={device.title}>
      <p className="status-title" aria-hidden="true">
        <span className="led" />
        {device.title}
      </p>
      <dl>
        {device.rows.map(({ key, value }) => {
          const running = value.match(/^(.*?)\s*\[(RUNNING|OK|ONLINE)\]$/i);
          return (
            <div className="row" key={key}>
              <dt>{key}</dt>
              <dd>
                {running ? (
                  <>
                    {running[1]} <span className="ok">[{running[2]}]</span>
                  </>
                ) : (
                  value
                )}
              </dd>
            </div>
          );
        })}
        <div className="row">
          <dt>{device.uptime}</dt>
          <dd>
            <time suppressHydrationWarning>{hms(uptime)}</time>
          </dd>
        </div>
        <div className="row row-pulse">
          <dt>{device.pulse}</dt>
          <dd>
            <svg className="ecg" viewBox="0 0 120 24" preserveAspectRatio="none" aria-hidden="true">
              <path d={ECG} style={{ animationDuration: `${(120 / device.bpm).toFixed(2)}s` }} />
            </svg>
            <span className="bpm">
              {bpm} <small>BPM</small>
            </span>
          </dd>
        </div>
      </dl>
    </section>
  );
}
