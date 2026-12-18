"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent } from "react";
import { has, portfolio } from "@/content";
import { terminal as t } from "@/content/ui";
import { pad, slug } from "@/lib/text";

type Kind = "in" | "out" | "ok" | "err" | "sys";
type Line = { id: number; kind: Kind; text: string };
type Reply = { lines: [Kind, string][]; clear?: boolean; copy?: string; open?: string };

const { profile, contact, projects, experience, skills, awards, docs, channels } = portfolio;
const out = (text: string): [Kind, string] => ["out", text];

/** Links the shell can open; empty ones answer "not linked yet". */
const LINKS: Record<string, string> = {
  github: contact.github,
  linkedin: contact.linkedin,
  website: contact.website,
  cv: contact.cvVi,
  ...Object.fromEntries(channels.map((c) => [slug(c.name), c.url])),
};

function openLink(name: string): Reply {
  const key = name.toLowerCase();
  if (!(key in LINKS)) return { lines: [["err", t.unknownLink(name, Object.keys(LINKS).join(", "))]] };
  if (!has(LINKS[key])) return { lines: [["err", t.noLink(key)]] };
  return { lines: [["ok", t.opening(key)]], open: LINKS[key] };
}

/** What the shell says back. Everything it knows comes from portfolio.json. */
function respond(raw: string): Reply {
  const [cmd = "", ...args] = raw.trim().split(/\s+/);
  const arg = args.join(" ");
  switch (slug(cmd)) {
    case "":
      return { lines: [] };
    case "help":
      return { lines: [out(t.available), ...t.commands.map(([n, d]) => out(`  ${n.padEnd(10)}${d}`))] };
    case "whoami":
      return {
        lines: [out(`${profile.displayName} — ${profile.headline}`), out(`${profile.location} · ${profile.utc} · ${profile.status.toLowerCase()}`)],
      };
    case "about":
      return { lines: [out(profile.bioShort)] };
    case "projects":
    case "work":
      return { lines: projects.map((p, i) => out(`${pad(i + 1)}  ${p.title}  [${p.badge}]`)) };
    case "skills":
      return { lines: skills.layers.map((l) => out(`${l.part} ${l.name.toUpperCase()}: ${l.pins.join(" · ")}`)) };
    case "exp":
    case "experience":
      return {
        lines: experience.map((e, i) => out(`v${experience.length - i}.0  ${e.period.padEnd(18)}${e.role} @ ${e.org}`)),
      };
    case "awards":
      return { lines: awards.map((a) => out(`${a.date}  ${a.title}`)) };
    case "ls":
      return { lines: docs.map((d) => out(`${d.title}/  (${d.size})`)) };
    case "cat": {
      const doc = docs.find((d) => arg && slug(d.title).includes(slug(arg)));
      if (doc) return { lines: [out(`${doc.title} — ${doc.about}`)] };
      if (/secret/i.test(arg)) return { lines: [["err", t.denied]] };
      return { lines: [["err", t.noFile(arg)]] };
    }
    case "contact":
    case "email":
      return has(contact.email)
        ? { lines: [out(`→ ${contact.email}`)], copy: contact.email }
        : { lines: [["sys", t.noEmail]] };
    case "socials":
      return {
        lines: Object.entries(LINKS).map(([k, v]) => out(`${k.padEnd(14)}${has(v) ? v : "—"}`)),
      };
    case "open":
      return openLink(arg);
    case "github":
    case "linkedin":
    case "website":
    case "cv":
      return openLink(slug(cmd));
    case "clear":
    case "cls":
      return { lines: [], clear: true };
    case "cd":
      return /secret/i.test(arg) ? { lines: [["err", t.denied]] } : { lines: [["sys", t.cd]] };
    case "sudo":
      return { lines: [out(t.sudo[0]), ["ok", t.sudo[1]]] };
    case "echo":
      return { lines: [out(arg)] };
    case "date":
      return { lines: [out(new Date().toLocaleString("vi-VN", { timeZone: profile.timeZone }))] };
    case "exit":
    case "logout":
      return { lines: [["sys", t.exit]] };
    case "rm":
      return { lines: [["err", t.rm]] };
    case "hi":
    case "hello":
    case "chao":
    case "xin-chao":
      return { lines: [out(t.hello)] };
    default:
      return { lines: [["err", t.notFound(cmd)]] };
  }
}

/**
 * A small interactive shell in the contact section: history on ↑/↓, Tab completes a command,
 * Ctrl+L clears. The buttons underneath run the common commands for people who'd rather not type.
 */
export function Terminal() {
  const prompt = `${t.user}@${t.host}:~$`;
  const [lines, setLines] = useState<Line[]>(() => t.greeting.map((text, id) => ({ id, kind: "sys", text })));
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [browsing, setBrowsing] = useState<number | null>(null);
  const nextId = useRef(t.greeting.length);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  // Keep the newest output in view.
  useEffect(() => {
    const body = bodyRef.current;
    if (body) body.scrollTop = body.scrollHeight;
  }, [lines]);

  const push = (items: [Kind, string][]) => {
    const first = nextId.current;
    nextId.current += items.length;
    const made = items.map(([kind, text], i) => ({ id: first + i, kind, text }));
    setLines((prev) => [...prev, ...made].slice(-120));
  };

  const run = (raw: string) => {
    const reply = respond(raw);
    if (reply.clear) setLines([]);
    else push([["in", raw], ...reply.lines]);
    if (raw.trim()) setHistory((h) => [...h, raw.trim()].slice(-30));
    setBrowsing(null);
    setValue("");
    if (reply.copy)
      navigator.clipboard?.writeText(reply.copy).then(
        () => push([["ok", t.copied]]),
        () => {},
      );
    if (reply.open) window.open(reply.open, "_blank", "noopener,noreferrer");
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    run(value);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp" && history.length) {
      e.preventDefault();
      const i = browsing === null ? history.length - 1 : Math.max(0, browsing - 1);
      setBrowsing(i);
      setValue(history[i]);
    } else if (e.key === "ArrowDown" && browsing !== null) {
      e.preventDefault();
      const i = browsing + 1;
      setBrowsing(i < history.length ? i : null);
      setValue(i < history.length ? history[i] : "");
    } else if (e.key === "Tab" && value.trim()) {
      // Complete a unique command; otherwise let Tab move focus as usual.
      const hits = t.commands.map(([n]) => n).filter((n) => n.startsWith(value.trim().toLowerCase()));
      if (hits.length === 1 && hits[0] !== value.trim()) {
        e.preventDefault();
        setValue(`${hits[0]} `);
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  };

  const focusInput = (e: MouseEvent) => {
    if (window.getSelection()?.toString()) return; // let people select and copy output
    if (e.target instanceof Element && e.target.closest("button, a")) return;
    inputRef.current?.focus({ preventScroll: true });
  };

  return (
    <div className="panel term">
      <div className="win-head">
        <span className="dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="win-title">
          {t.user}@{t.host}: ~
        </span>
        <span className="win-meta" aria-hidden="true">
          nox-shell
        </span>
      </div>
      <div className="term-body" ref={bodyRef} onClick={focusInput}>
        <div role="log" aria-live="polite" aria-label={t.output}>
          {lines.map((l) => (
            <p key={l.id} className={`t-line t-${l.kind}`}>
              {l.kind === "in" ? (
                <>
                  <span className="t-prompt">{prompt}</span> {l.text}
                </>
              ) : (
                l.text
              )}
            </p>
          ))}
        </div>
        <form className="t-form" onSubmit={onSubmit}>
          <label className="t-prompt" htmlFor={inputId}>
            {prompt}
          </label>
          <input
            id={inputId}
            ref={inputRef}
            className="t-input"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="send"
            aria-label={t.label}
          />
        </form>
      </div>
      <div className="t-quick">
        {t.quick.map((q) => (
          <button key={q} type="button" onClick={() => run(q)}>
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}
