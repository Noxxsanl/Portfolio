"use client";

import { useEffect, useRef, useState } from "react";
import { has, portfolio } from "@/content";
import { chrome, nav, sectionOrder } from "@/content/ui";

const { profile, contact } = portfolio;
const navIds = new Set(nav.map((n) => n.id));

/** The top-bar link a section belongs to: its own, or the nearest one before it. */
function linkFor(sectionId: string) {
  for (let i = sectionOrder.indexOf(sectionId); i >= 0; i--) {
    if (navIds.has(sectionOrder[i])) return sectionOrder[i];
  }
  return null;
}

/**
 * The top bar: section links centred across the top (the one in view underlined), a thin
 * reading-progress line along the very top edge, a white background once the page scrolls, and a
 * full-screen menu on narrow screens.
 */
export function Topbar() {
  const [active, setActive] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const progress = useRef<HTMLDivElement>(null);

  // Which section crosses the middle of the screen.
  useEffect(() => {
    const crossing = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) crossing.add(e.target.id);
          else crossing.delete(e.target.id);
        }
        const id = sectionOrder.find((s) => crossing.has(s));
        setActive(id ? linkFor(id) : null);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const id of sectionOrder) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, []);

  // Once per frame while scrolling: stretch the progress line, and fade the background in once
  // the page has moved.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const done = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      progress.current?.style.setProperty("--progress", done.toFixed(4));
      setScrolled(window.scrollY > 24);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // The open menu locks the page and closes on Escape.
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    html.setAttribute("data-menu", "");
    window.addEventListener("keydown", onKey);
    return () => {
      html.removeAttribute("data-menu");
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <a className="skip" href="#main">
        {chrome.skipLink}
      </a>
      <div className="progress" ref={progress} aria-hidden="true" />
      <header className="topbar" data-scrolled={scrolled || open || undefined}>
        <div className="topbar-inner">
          <a
            className="logo"
            href="#top"
            aria-label={`${profile.displayName} — ${chrome.backToTop}`}
            onClick={() => setOpen(false)}
          >
            <span className="logo-mark" aria-hidden="true">
              {profile.nickname.charAt(0)}
            </span>
            {profile.nickname}
          </a>
          <nav className="topnav" aria-label={chrome.navLabel}>
            {nav.map(({ id, label }) => (
              <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined}>
                {label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            className="menu-btn"
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => setOpen(!open)}
          >
            <span className="menu-icon" aria-hidden="true">
              <i />
              <i />
            </span>
            {open ? chrome.close : chrome.menu}
          </button>
        </div>
      </header>

      <div id="menu" className="menu" hidden={!open}>
        <nav aria-label={chrome.navLabel}>
          {nav.map(({ id, label }, i) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={active === id ? "location" : undefined}
              onClick={() => setOpen(false)}
              style={{ ["--i" as string]: i }}
            >
              {label}
            </a>
          ))}
        </nav>
        <p className="menu-foot">
          <span className="dot" aria-hidden="true" />
          {profile.status}
          {has(contact.email) && ` · ${contact.email}`}
        </p>
      </div>
    </>
  );
}
