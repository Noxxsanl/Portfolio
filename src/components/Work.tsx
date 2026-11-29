import { Fragment, type CSSProperties } from "react";
import { projects, work, type Project } from "@/content/site";
import { external } from "./Icon";
import { SectionHead } from "./SectionHead";

export function Work() {
  return (
    <section id="work" aria-labelledby="work-title">
      <SectionHead
        id="work-title"
        index={work.index}
        label={work.label}
        meta={`${String(projects.length).padStart(2, "0")} modules`}
        heading={work.heading}
      />
      <div className="modules">
        {projects.map((p, i) => (
          <Module key={p.id} project={p} index={i} />
        ))}
      </div>
    </section>
  );
}

/**
 * A project as a hardware module: a header strip with its status LED, the signal path from input
 * to output (pulses run along it), the write-up, and a spec sheet that folds open.
 */
function Module({ project: p, index }: { project: Project; index: number }) {
  return (
    <article className="module reveal" style={{ "--d": `${(index % 2) * 110}ms` } as CSSProperties}>
      <header className="mod-top">
        <span className="mod-id">{p.id}</span>
        <span className="mod-year">{p.year}</span>
        <span className="mod-status" data-status={p.status.toLowerCase().replace(/\s+/g, "-")}>
          {p.status}
        </span>
      </header>

      <div className="flow" role="img" aria-label={`Signal path: ${p.flow.join(" to ")}`}>
        {p.flow.map((stop, i) => (
          <Fragment key={stop}>
            {i > 0 && (
              <span className="wire" style={{ "--i": i - 1 } as CSSProperties}>
                <i />
              </span>
            )}
            <span className="node">{stop}</span>
          </Fragment>
        ))}
      </div>

      <div className="mod-body">
        <h3 className="mod-title">
          {p.href ? (
            <a href={p.href} {...external(p.href)}>
              {p.title}
            </a>
          ) : (
            p.title
          )}
        </h3>
        <p className="mod-blurb">{p.blurb}</p>
        <ul className="tags" aria-label="Built with">
          {p.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <details className="spec">
          <summary>
            <span className="chev" aria-hidden="true">
              ▸
            </span>
            Spec sheet
          </summary>
          <dl>
            <div>
              <dt>Role</dt>
              <dd>{p.role}</dd>
            </div>
            <div>
              <dt>Outcome</dt>
              <dd>{p.outcome}</dd>
            </div>
            <div>
              <dt>Under the hood</dt>
              <dd>{p.detail}</dd>
            </div>
          </dl>
        </details>
      </div>
    </article>
  );
}
