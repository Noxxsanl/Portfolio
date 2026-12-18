"use client";

import { useEffect, useRef, useState } from "react";
import { has, portfolio } from "@/content";
import { chrome, nav, sectionOrder } from "@/content/ui";

const { profile, contact } = portfolio;
const navIds = new Set(nav.map((n) => n.id));

/** The top-bar link a section belongs to: its own, or the nearest one before it (none for the hero). */
function linkFor(sectionId: string) {
  for (let i = sectionOrder.indexOf(sectionId); i >= 0; i--) {
    if (navIds.has(sectionOrder[i])) return sectionOrder[i];
  }
  return null;
}

/**
 * Fixed top bar: wordmark, section links (the one in view is marked current), a scroll-progress
 * trace along the bottom edge, and a full-screen menu on narrow screens.
 */
export function Topbar() {
  const [active, setActive] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const barRef = useRef<HTMLElement>(null);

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

  // Scroll progress (written straight to a CSS variable) and the solid background once scrolled.
  useEffect(() => {
    const bar = barRef.current;
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar?.style.setProperty("--p", max > 0 ? (window.scrollY / max).toFixed(4) : "0");
      setScrolled(window.scrollY > 24);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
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
      <header className="topbar" ref={barRef} data-scrolled={scrolled || open || undefined}>
        <div className="topbar-inner">
          <a className="logo" href="#top" aria-label={`${profile.displayName} — ${chrome.backToTop}`} onClick={() => setOpen(false)}>
            {profile.monogram}
            <span className="logo-caret" aria-hidden="true">
              _
            </span>
          </a>
          <nav className="topnav" aria-label="Mục lục">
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
        <div className="progress" aria-hidden="true">
          <i />
        </div>
      </header>

      <div id="menu" className="menu" hidden={!open}>
        <nav aria-label="Mục lục">
          {nav.map(({ id, label }, i) => (
            <a key={id} href={`#${id}`} onClick={() => setOpen(false)} style={{ ["--i" as string]: i }}>
              <span className="menu-idx">{String(i + 1).padStart(2, "0")}</span>
              {label}
            </a>
          ))}
        </nav>
        <p className="menu-foot">
          <span className="led" aria-hidden="true" />
          {profile.status}
          {has(contact.email) && ` · ${contact.email}`}
        </p>
      </div>
    </>
  );
}
