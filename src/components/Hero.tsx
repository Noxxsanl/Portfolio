"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { has, portfolio } from "@/content";
import { hero } from "@/content/ui";
import { decodeText } from "@/lib/decode";
import { useFocus } from "@/lib/focus";
import { prefersReducedMotion } from "@/lib/motion";
import { CodeWindow } from "./CodeWindow";
import { CyborgEye } from "./CyborgEye";
import { DeviceStatus } from "./DeviceStatus";
import { external, Icon, type IconName } from "./Icon";
import { LocalClock } from "./LocalClock";
import { useBoot } from "./Providers";
import { XrayName } from "./XrayName";

const { profile, contact } = portfolio;

type Action = { label: string; href: string; icon?: IconName };

/** Buttons in the order they show; the first is the lime one. Empty links never render. */
const actions: Action[] = [
  has(contact.github) ? { label: hero.actions.github, href: contact.github, icon: "github" } : null,
  { label: hero.actions.work, href: "#work" },
  has(contact.cvVi) ? { label: hero.actions.cv, href: contact.cvVi, icon: "file" } : null,
  { label: hero.actions.contact, href: "#contact" },
].filter((a): a is Action => a !== null);

/**
 * The first screen. Left: who and what, with the name decoding in; right: the firmware window,
 * the live device panel and the core stack. Everything waits for the boot screen, then plays in
 * order — mono labels decode, the name scans, the code types itself. With ?focus=… in the URL the
 * headline switches to that role's.
 */
export function Hero() {
  const { booted } = useBoot();
  const focus = useFocus();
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

  const roles = (focus?.headline ?? profile.headline).split(" · ");

  return (
    <section className="hero" id="top" ref={ref} aria-label={profile.displayName}>
      <div className="hero-meta">
        <p className="reveal" data-decode>
          {hero.kicker}
        </p>
        <p className="status-pill reveal">
          <span className="led" aria-hidden="true" />
          <span data-decode>{profile.status}</span>
        </p>
      </div>

      <div className="hero-grid">
        <div className="hero-main">
          <p className="hello reveal">
            {has(profile.avatar) ? (
              <Image className="avatar" src={profile.avatar} alt="" width={46} height={46} priority />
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

          <XrayName lines={profile.nameLines} play={play} />

          <p className="roles reveal">
            {roles.map((role) => (
              <span key={role} className="role">
                {role}
              </span>
            ))}
          </p>
          <span className="rule reveal" aria-hidden="true" />
          <p className="intro reveal">
            {profile.tagline} {profile.summary}
          </p>

          <div className="cta reveal">
            {actions.map((a, i) => (
              <a
                key={a.label}
                className={i === 0 ? "btn btn-primary" : "btn"}
                href={a.href}
                data-magnetic="0.18"
                {...external(a.href)}
              >
                {a.icon && <Icon name={a.icon} />}
                <span>{a.label}</span>
                <Icon name={a.href.startsWith("#") ? "arrowDown" : "arrow"} className="arrow" />
              </a>
            ))}
          </div>

          <p className="where reveal">
            {profile.location} <span aria-hidden="true">·</span> <LocalClock timeZone={profile.timeZone} />{" "}
            {profile.utc}
          </p>
        </div>

        <div className="hero-side">
          <div className="reveal">
            <CodeWindow play={play} />
          </div>
          <div className="reveal">
            <DeviceStatus />
          </div>
          <ul className="stack reveal" aria-label={hero.stackLabel}>
            {profile.coreStack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
