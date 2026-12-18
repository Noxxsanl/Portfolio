"use client";

import { Fragment, useState, type CSSProperties, type ReactNode } from "react";
import { portfolio, projectsFor, type ContributionGroup, type Project } from "@/content";
import { sections } from "@/content/ui";
import { setFocus, useFocus } from "@/lib/focus";
import { pad } from "@/lib/text";
import { external, Icon } from "./Icon";

const t = sections.work;

/**
 * Which cards take the full width: featured ones, plus the last of any run with an odd number of
 * cards, so no row is ever left half-empty whatever the filter.
 */
function spans(list: Project[]) {
  const wide = list.map((p) => !!p.featured);
  let run: number[] = [];
  const close = () => {
    if (run.length % 2 === 1) wide[run[run.length - 1]] = true;
    run = [];
  };
  list.forEach((p, i) => (p.featured ? close() : run.push(i)));
  close();
  return wide;
}

/**
 * The project grid and its filter. Each filter is one of the role profiles from portfolio.json:
 * choosing one narrows the projects, puts that role's picks first, swaps the hero headline and
 * writes ?focus=… into the URL, so the exact view can be sent to someone.
 */
export function ProjectBoard() {
  const focus = useFocus();
  // Once someone has used the filter, cards that mount are already in view: show them at once.
  const [touched, setTouched] = useState(false);
  const list = projectsFor(focus);
  const wide = spans(list);

  const choose = (id: string) => {
    setTouched(true);
    setFocus(id);
  };

  return (
    <>
      <div className="filters reveal" role="group" aria-label={t.filter}>
        <span className="filters-label" aria-hidden="true">
          {t.filter}
        </span>
        <button type="button" aria-pressed={!focus} onClick={() => choose("")}>
          {t.all}
        </button>
        {portfolio.focus.map((f) => (
          <button key={f.id} type="button" aria-pressed={focus?.id === f.id} onClick={() => choose(f.id)}>
            {f.label}
          </button>
        ))}
      </div>
      <p className="focus-note" aria-live="polite">
        {focus && (
          <>
            <span className="led" aria-hidden="true" />
            <b>{focus.headline}</b>
            <span>
              {t.focusSkills}: {focus.skills}
            </span>
          </>
        )}
      </p>

      <div className="modules">
        {list.map((p, i) => (
          <Module key={p.slug} project={p} index={i} wide={wide[i]} show={touched} />
        ))}
      </div>
    </>
  );
}

function Module({ project: p, index, wide, show }: { project: Project; index: number; wide: boolean; show: boolean }) {
  const number = pad(portfolio.projects.indexOf(p) + 1);
  const tagLimit = wide ? 10 : 6;
  return (
    <article
      id={`p-${p.slug}`}
      className={wide ? "module wide reveal" : "module reveal"}
      data-kind={p.kind}
      data-in={show ? "" : undefined}
      style={{ "--d": `${(index % 2) * 110}ms` } as CSSProperties}
    >
      <header className="mod-top">
        <span className="mod-id">{number}</span>
        <span className="mod-badge">{p.badge}</span>
        {p.period && <span className="mod-period">{p.period}</span>}
        <span className="mod-status">{p.status ?? p.tags.join(" · ")}</span>
      </header>

      <div
        className="flow"
        role="img"
        aria-label={`${t.signal}: ${p.flow.join(" → ")}`}
        data-duplex={p.duplex || undefined}
        style={{ "--w": p.flow.length - 1 } as CSSProperties}
      >
        {p.flow.map((stop, i) => (
          <Fragment key={stop}>
            {i > 0 && (
              <span className="wire" style={{ "--i": i - 1 } as CSSProperties}>
                <i />
                {p.duplex && <i />}
              </span>
            )}
            <span className="node">{stop}</span>
          </Fragment>
        ))}
      </div>

      <div className="mod-body">
        <h3 className="mod-title">{p.title}</h3>
        {p.subtitle && <p className="mod-sub">{p.subtitle}</p>}
        <p className="mod-blurb">{p.summary}</p>
        <ul className="tags" aria-label={t.stack}>
          {p.stack.slice(0, tagLimit).map((s) => (
            <li key={s}>{s}</li>
          ))}
          {p.stack.length > tagLimit && <li className="more">+{p.stack.length - tagLimit}</li>}
        </ul>
        <details className="spec">
          <summary>
            <span className="chev" aria-hidden="true">
              ▸
            </span>
            {t.spec}
          </summary>
          <dl>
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
            <Row label={t.stack}>{p.stack.join(" · ")}</Row>
            {p.tools && <Row label={t.tools}>{p.tools.join(" · ")}</Row>}
            {p.links && p.links.length > 0 && (
              <Row label={t.links}>
                <span className="spec-links">
                  {p.links.map((l) => (
                    <a key={l.url} href={l.url} {...external(l.url)}>
                      {l.label} <Icon name="arrow" />
                    </a>
                  ))}
                </span>
              </Row>
            )}
          </dl>
        </details>
      </div>
    </article>
  );
}

function Row({ label, tone, children }: { label: string; tone?: "ok" | "note"; children: ReactNode }) {
  return (
    <div className="spec-row" data-tone={tone}>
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
