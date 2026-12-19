"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { has, portfolio } from "@/content";
import { hero } from "@/content/ui";
import { useFocus } from "@/lib/focus";
import { external, Icon } from "./Icon";
import { LocalClock } from "./LocalClock";
import { SignalMesh } from "./SignalMesh";
import { SocialLinks } from "./SocialLinks";

const { profile, contact } = portfolio;

/** The hero fades in piece by piece, each a beat after the one before. */
const beat = (n: number) => ({ "--d": `${n * 80}ms` }) as CSSProperties;

/**
 * The first screen, centred over a small live signal mesh: the portrait (or the NOX monogram until
 * there is one) sending out slow rings like the mesh's main hub, the name, what the person does
 * (the part after "·" in blue), their profiles, a short intro and two buttons. With ?focus=… in the
 * URL the role line switches to that role's.
 */
export function Hero() {
  const focus = useFocus();
  const [role, ...rest] = (focus?.headline ?? profile.headline).split(" · ");

  return (
    <section className="hero" id="top" aria-labelledby="hero-name">
      <SignalMesh />
      <div className="hero-inner">
        <div className="avatar-wrap reveal" style={beat(0)}>
          <span className="pulses" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="avatar">
            {has(profile.avatar) ? (
              <Image
                src={profile.avatar}
                alt={profile.name}
                width={120}
                height={120}
                loading="eager"
                fetchPriority="high"
              />
            ) : (
              <span className="monogram" aria-hidden="true">
                {profile.monogram}
              </span>
            )}
          </span>
        </div>

        <h1 className="name reveal" id="hero-name" style={beat(1)}>
          {profile.name}
        </h1>
        <p className="role reveal" style={beat(2)}>
          {role}
          {rest.length > 0 && (
            <>
              {" · "}
              <span className="role-accent">{rest.join(" · ")}</span>
            </>
          )}
        </p>

        <div className="hero-links reveal" style={beat(3)}>
          <SocialLinks label={hero.links} />
          <p className="hero-meta">
            <span className="chip">
              <span className="dot" aria-hidden="true" />
              {profile.status}
            </span>
            <span className="chip">
              <Icon name="pin" />
              {profile.location} · <LocalClock timeZone={profile.timeZone} /> ({profile.utc})
            </span>
          </p>
        </div>

        <p className="intro reveal" style={beat(4)}>
          {profile.tagline} {profile.summary}
        </p>

        <div className="cta reveal" style={beat(5)}>
          <a className="btn btn-primary" href="#work">
            {hero.actions.work}
          </a>
          {has(contact.cvVi) ? (
            <a className="btn" href={contact.cvVi} {...external(contact.cvVi)}>
              <Icon name="file" />
              {hero.actions.cv}
              <span className="btn-note">PDF</span>
            </a>
          ) : (
            <a className="btn" href="#contact">
              <Icon name="mail" />
              {hero.actions.contact}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
