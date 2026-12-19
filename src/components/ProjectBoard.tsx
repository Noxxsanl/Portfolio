"use client";

import { useRef, type CSSProperties, type ReactNode, type Ref } from "react";
import { portfolio, projectsFor, type ContributionGroup, type Project } from "@/content";
import { sections } from "@/content/ui";
import { setFocus, useFocus } from "@/lib/focus";
import { pad, slug } from "@/lib/text";
import { Cover } from "./Cover";
import { external, Icon } from "./Icon";

const t = sections.work;

/**
 * The project grid and its filter. Each filter is one of the role profiles from portfolio.json:
 * choosing one narrows the projects, puts that role's picks first, swaps the hero's role line and
 * writes ?focus=… into the URL, so the exact view can be sent to someone. Cards a new filter brings
 * in fade up like the rest (ScrollReveals watches for them).
 */
export function ProjectBoard() {
  const focus = useFocus();
  const list = projectsFor(focus);

  return (
    <>
      <div className="filters reveal" role="group" aria-label={t.filter}>
        <button type="button" aria-pressed={!focus} onClick={() => setFocus("")}>
          {t.all}
        </button>
        {portfolio.focus.map((f) => (
          <button key={f.id} type="button" aria-pressed={focus?.id === f.id} onClick={() => setFocus(f.id)}>
            {f.label}
          </button>
        ))}
      </div>
      <p className="focus-note" aria-live="polite">
        {focus && (
          <>
            <b>{focus.headline}</b>
            <span>
              {t.focusSkills}: {focus.skills}
            </span>
          </>
        )}
      </p>

      <div className="projects">
        {list.map((p, i) => (
          <ProjectCard key={p.slug} project={p} index={i} />
        ))}
      </div>
    </>
  );
}

/** A card: cover, title, the blue subtitle, the summary, how it works, the main stack, and a button for the rest. */
function ProjectCard({ project: p, index }: { project: Project; index: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const shown = p.stack.slice(0, p.featured ? 10 : 5);
  const hidden = p.stack.length - shown.length;

  return (
    <article
      id={`p-${p.slug}`}
      className={p.featured ? "project featured reveal" : "project reveal"}
      style={{ "--d": `${(index % 3) * 90}ms` } as CSSProperties}
    >
      <Cover project={p} />
      <div className="project-body">
        <h3 className="project-title">{p.title}</h3>
        {p.subtitle && <p className="project-sub">{p.subtitle}</p>}
        <p className="project-blurb">{p.summary}</p>
        <p className="project-path">
          <span className="visually-hidden">{t.path}: </span>
          {p.flow.join(p.duplex ? " ⇄ " : " → ")}
        </p>
        <ul className="tags" aria-label={t.stack}>
          {shown.map((s) => (
            <li key={s}>{s}</li>
          ))}
          {hidden > 0 && <li className="tag-more">+{hidden}</li>}
        </ul>
        <button type="button" className="text-link project-open" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
          {t.open}
          <Icon name="arrowRight" />
        </button>
      </div>
      <ProjectSheet project={p} ref={dialog} />
    </article>
  );
}

/**
 * Everything about one project, in a modal dialog over the page: role, context, problem,
 * architecture, what was done, results, notes, stack and links. Closes on Escape, the × button or a
 * click outside it.
 */
function ProjectSheet({ project: p, ref }: { project: Project; ref: Ref<HTMLDialogElement> }) {
  const titleId = `p-${p.slug}-sheet`;
  return (
    <dialog
      ref={ref}
      className="sheet"
      data-kind={p.kind}
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      <header className="sheet-head">
        <p className="sheet-kicker">
          <span className="cover-kind">{t.kinds[p.kind] ?? p.kind}</span>
          <span>
            {p.badge}
            {p.period && ` · ${p.period}`}
          </span>
          {p.status && (
            <span className="status" data-status={slug(p.status)}>
              {p.status}
            </span>
          )}
        </p>
        <h2 id={titleId}>{p.title}</h2>
        {p.subtitle && <p className="sheet-sub">{p.subtitle}</p>}
        <form method="dialog">
          <button className="sheet-close" aria-label={t.close}>
            <Icon name="x" />
          </button>
        </form>
      </header>

      <div className="sheet-body">
        <p className="sheet-summary">{p.summary}</p>
        <ol className="path" aria-label={t.path}>
          {p.flow.map((stop, i) => (
            <li key={stop}>
              {i > 0 && (
                <span className="path-arrow" aria-hidden="true">
                  {p.duplex ? "⇄" : "→"}
                </span>
              )}
              <span className="path-stop">{stop}</span>
            </li>
          ))}
        </ol>
        <dl className="spec">
          {p.role && <Row label={t.role}>{p.role}</Row>}
          {p.context && <Row label={t.context}>{p.context}</Row>}
          {p.problem && p.problem !== p.summary && <Row label={t.problem}>{p.problem}</Row>}
          {p.architecture && <Row label={t.architecture}>{p.architecture}</Row>}
          <Row label={t.did}>
            <Contributions items={p.contributions} />
          </Row>
          {p.results && p.results.length > 0 && (
            <Row label={t.results} tone="ok">
              <ul className="bullets">
                {p.results.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </Row>
          )}
          {p.note && (
            <Row label={t.note} tone="note">
              {p.note}
            </Row>
          )}
          <Row label={t.stack}>
            <ul className="tags">
              {p.stack.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </Row>
          {p.tools && <Row label={t.tools}>{p.tools.join(" · ")}</Row>}
          {p.links && p.links.length > 0 && (
            <Row label={t.links}>
              <span className="spec-links">
                {p.links.map((l) => (
                  <a key={l.url} className="text-link" href={l.url} {...external(l.url)}>
                    {l.label} <Icon name="arrow" />
                  </a>
                ))}
              </span>
            </Row>
          )}
        </dl>
      </div>
    </dialog>
  );
}

function Row({ label, tone, children }: { label: string; tone?: "ok" | "note"; children: ReactNode }) {
  return (
    <div className="spec-row" data-row={tone}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function Contributions({ items }: { items: (string | ContributionGroup)[] }) {
  if (items.every((i) => typeof i === "string"))
    return (
      <ul className="bullets">
        {items.map((s) => (
          <li key={s as string}>{s as string}</li>
        ))}
      </ul>
    );
  return (
    <ol className="groups">
      {items.map((g, i) =>
        typeof g === "string" ? (
          <li key={g}>{g}</li>
        ) : (
          <li key={g.title}>
            <span className="group-title">
              {pad(i + 1)} · {g.title}
            </span>
            <ul className="bullets">
              {g.items.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </li>
        ),
      )}
    </ol>
  );
}
