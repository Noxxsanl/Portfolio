import type { CSSProperties } from "react";
import { portfolio } from "@/content";
import { sections } from "@/content/ui";
import { slug } from "@/lib/text";
import { ProjectBoard } from "./ProjectBoard";
import { SectionHead } from "./SectionHead";

const t = sections.work;

export function Work() {
  return (
    <section id="work" aria-labelledby="work-title">
      <SectionHead
        id="work-title"
        index={t.index}
        label={t.label}
        meta={t.count(portfolio.projects.length)}
        heading={t.heading}
      />
      <ProjectBoard />

      <div className="wip">
        <p className="sub-label reveal">
          <span data-decode>{t.inProgress}</span>
          <span className="sub-note">{t.inProgressNote}</span>
        </p>
        <ul className="wip-list">
          {portfolio.inProgress.map((w, i) => (
            <li
              key={w.title}
              className="wip-card reveal"
              data-status={slug(w.status)}
              style={{ "--d": `${i * 100}ms` } as CSSProperties}
            >
              <p className="wip-top">
                <span className="led" aria-hidden="true" />
                <span className="wip-status">{w.status}</span>
                {w.context && <span className="wip-ctx">{w.context}</span>}
              </p>
              <h3>{w.title}</h3>
              <p className="wip-sum">{w.summary}</p>
              <ul className="tags">
                {w.stack.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
