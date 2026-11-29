"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent } from "react";
import { contact, expertise, hero, links, projects, site } from "@/content/site";

type Kind = "in" | "out" | "ok" | "err" | "sys";
type Line = { id: number; kind: Kind; text: string };
type Reply = { lines: [Kind, string][]; clear?: boolean; copy?: string; open?: string };

const COMMANDS: [string, string][] = [
  ["help", "list commands"],
  ["whoami", "who's on the other end"],
  ["about", "the short version"],
  ["projects", "modules I've shipped"],
  ["skills", "what's on the board"],
  ["contact", "email me (copies the address)"],
  ["socials", "where else to find me"],
  ["clear", "wipe the screen"],
];
const QUICK = ["help", "whoami", "projects", "contact"];
const SOCIALS: Record<string, string> = { github: links.github, linkedin: links.linkedin, blog: links.blog };

function openLink(name: string): Reply {
  const href = SOCIALS[name.toLowerCase()];
  if (!href) return { lines: [["err", `open: unknown link '${name}'. Try: ${Object.keys(SOCIALS).join(", ")}.`]] };
  if (href === "#") return { lines: [["err", `${name}: link not set yet.`]] };
  return { lines: [["ok", `Opening ${name}…`]], open: href };
}

/** What the shell says back. Everything it knows comes from content/site.tsx. */
function respond(raw: string): Reply {
  const [cmd = "", ...args] = raw.trim().split(/\s+/);
  const arg = args.join(" ");
  switch (cmd.toLowerCase()) {
    case "":
      return { lines: [] };
    case "help":
      return {
        lines: [["out", "Available commands:"], ...COMMANDS.map(([n, d]): [Kind, string] => ["out", `  ${n.padEnd(10)}${d}`])],
      };
    case "whoami":
      return {
        lines: [
          ["out", `${site.name} — ${hero.roles.join(" · ")}`],
          ["out", `${hero.location} · ${hero.utc} · ${hero.status.toLowerCase()}`],
        ],
      };
    case "about":
      return { lines: [["out", contact.terminal.bio]] };
    case "projects":
    case "work":
      return { lines: projects.map((p): [Kind, string] => ["out", `${p.id}  ${p.title.padEnd(19)}[${p.status.toUpperCase()}]`]) };
    case "skills":
      return {
        lines: expertise.chips.map((c): [Kind, string] => ["out", `${c.part} ${c.name.toUpperCase().padEnd(10)}${c.pins.join(" · ")}`]),
      };
    case "contact":
    case "email":
      return { lines: [["out", `→ ${site.email}`]], copy: site.email };
    case "socials":
      return {
        lines: [
          ...Object.entries(SOCIALS).map(([k, v]): [Kind, string] => ["out", `${k.padEnd(10)}${v === "#" ? "(not linked yet)" : v}`]),
          ["sys", "Tip: `open github` opens one."],
        ],
      };
    case "open":
      return openLink(arg);
    case "github":
    case "linkedin":
    case "blog":
      return openLink(cmd);
    case "clear":
    case "cls":
      return { lines: [], clear: true };
    case "ls":
      return { lines: [["out", "projects/  skills/  contact.txt  .secrets/"]] };
    case "cat":
      if (/contact/i.test(arg)) return { lines: [["out", site.email]] };
      if (/secret/i.test(arg)) return { lines: [["err", "Permission denied. Nice try, human."]] };
      return { lines: [["err", `cat: ${arg || "?"}: no such file`]] };
    case "cd":
      if (/secret/i.test(arg)) return { lines: [["err", "Permission denied. Nice try, human."]] };
      return { lines: [["sys", "No need — everything is on one page. Just scroll."]] };
    case "sudo":
      return { lines: [["out", "[sudo] password for guest: ********"], ["ok", "Access granted. Next step: run `contact`."]] };
    case "echo":
      return { lines: [["out", arg]] };
    case "date":
      return { lines: [["out", new Date().toString()]] };
    case "exit":
    case "logout":
      return { lines: [["sys", "There is no exit. Only scroll."]] };
    case "rm":
      return { lines: [["err", "rm: permission denied — this body is load-bearing."]] };
    case "hi":
    case "hello":
      return { lines: [["out", "Hello, human. Type `help` to look around."]] };
    default:
      return { lines: [["err", `command not found: ${cmd}. Type 'help'.`]] };
  }
}

/**
 * A small interactive shell in the contact section: history on ↑/↓, Tab completes a command,
 * Ctrl+L clears. The buttons underneath run the common commands for people who'd rather not type.
 */
export function Terminal() {
  const { user, host, greeting } = contact.terminal;
  const prompt = `${user}@${host}:~$`;
  const [lines, setLines] = useState<Line[]>(() => greeting.map((text, id) => ({ id, kind: "sys", text })));
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [browsing, setBrowsing] = useState<number | null>(null);
  const nextId = useRef(greeting.length);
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
        () => push([["ok", "✓ Copied to clipboard."]]),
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
      const hits = COMMANDS.map(([n]) => n).filter((n) => n.startsWith(value.trim().toLowerCase()));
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
          {user}@{host}: ~
        </span>
        <span className="win-meta" aria-hidden="true">
          nx-shell
        </span>
      </div>
      <div className="term-body" ref={bodyRef} onClick={focusInput}>
        <div role="log" aria-live="polite" aria-label="Terminal output">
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
            aria-label="Terminal command"
          />
        </form>
      </div>
      <div className="t-quick">
        {QUICK.map((q) => (
          <button key={q} type="button" onClick={() => run(q)}>
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}
