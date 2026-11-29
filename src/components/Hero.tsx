"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { hero, stack } from "@/content/site";
import { decodeText } from "@/lib/decode";
import { prefersReducedMotion } from "@/lib/motion";
import { CodeWindow } from "./CodeWindow";
import { CyborgEye } from "./CyborgEye";
import { DeviceStatus } from "./DeviceStatus";
import { external, Icon } from "./Icon";
import { LocalClock } from "./LocalClock";
import { useBoot } from "./Providers";
import { XrayName } from "./XrayName";

/**
 * The first screen. Left: who and what, with the name decoding in; right: the firmware window,
 * the live device panel and the core stack. Everything waits for the boot screen, then plays in
 * order — mono labels decode, the name scans, the code types itself.
 */
export function Hero() {
  const { booted } = useBoot();
  const [play, setPlay] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!booted) return;
    const root = ref.current;
    if (!root) return;
    const stops: (() => void)[] = [];
    const timer = setTimeout(() => {
      setPlay(true);
      root.querySelectorAll<HTMLElement>(".reveal").forEach((el, i) => {
        el.style.setProperty("--d", `${i * 80}ms`);
        el.setAttribute("data-in", "");
      });
      if (prefersReducedMotion()) return;
      root.querySelectorAll("[data-decode]").forEach((el, i) => {
        stops.push(decodeText(el, { delay: 140 + i * 120 }));
      });
    }, 60);
    return () => {
      clearTimeout(timer);
      stops.forEach((stop) => stop());
    };
  }, [booted]);

  return (
    <section className="hero" id="top" ref={ref} aria-label="Introduction">
      <div className="hero-meta">
        <p className="reveal" data-decode>
          {hero.kicker}
        </p>
        <p className="status-pill reveal">
          <span className="led" aria-hidden="true" />
          <span data-decode>{hero.status}</span>
        </p>
      </div>

      <div className="hero-grid">
        <div className="hero-main">
          <p className="hello reveal">
            {hero.avatar ? (
              <Image className="avatar" src={hero.avatar} alt="" width={46} height={46} priority />
            ) : (
              <CyborgEye />
            )}
            <span className="hello-tag" data-decode>
              {hero.tag}
            </span>
            <span className="hello-text" data-decode>
              {hero.hello}
            </span>
          </p>

          <XrayName lines={hero.name} play={play} />

          <p className="roles reveal">
            {hero.roles.map((role) => (
              <span key={role} className="role">
                {role}
              </span>
            ))}
          </p>
          <span className="rule reveal" aria-hidden="true" />
          <p className="intro reveal">{hero.intro}</p>

          <div className="cta reveal">
            {hero.actions.map((a) => (
              <a
                key={a.label}
                className={a.primary ? "btn btn-primary" : "btn"}
                href={a.href}
                data-magnetic="0.18"
                {...external(a.href)}
              >
                {a.icon && <Icon name={a.icon} />}
                <span>{a.label}</span>
                <Icon name="arrow" className="arrow" />
              </a>
            ))}
          </div>

          <p className="where reveal">
            {hero.location} <span aria-hidden="true">·</span> <LocalClock timeZone={hero.timeZone} /> {hero.utc}
          </p>
        </div>

        <div className="hero-side">
          <div className="reveal">
            <CodeWindow play={play} />
          </div>
          <div className="reveal">
            <DeviceStatus />
          </div>
          <ul className="stack reveal" aria-label="Core stack">
            {stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
