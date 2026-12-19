import type { CSSProperties } from "react";
import { portfolio } from "@/content";
import { sections } from "@/content/ui";
import { slug } from "@/lib/text";
import { ProjectBoard } from "./ProjectBoard";
import { SectionHead } from "./SectionHead";

const t = sections.work;

/** The projects, right after the hero, then what's still in progress. */
export function Work() {
  return (
    <section id="work" className="band" aria-labelledby="work-title">
      <div className="wrap">
        <SectionHead
          id="work-title"
          title={t.title}
          sub={t.sub}
          aside={<p className="sec-count">{t.count(portfolio.projects.length)}</p>}
        />
        <ProjectBoard />

        <div className="wip">
          <h3 className="sub-title reveal">
            {t.inProgress}
            <span>{t.inProgressNote}</span>
          </h3>
          <ul className="wip-list">
            {portfolio.inProgress.map((w, i) => (
              <li key={w.title} className="wip-card reveal" style={{ "--d": `${i * 90}ms` } as CSSProperties}>
                <p className="wip-top">
                  <span className="status" data-status={slug(w.status)}>
                    {w.status}
                  </span>
                  {w.context && <span>{w.context}</span>}
                </p>
                <h4>{w.title}</h4>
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
      </div>
    </section>
  );
}
