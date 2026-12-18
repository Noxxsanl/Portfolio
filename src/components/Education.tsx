import type { CSSProperties } from "react";
import { portfolio } from "@/content";
import { sections } from "@/content/ui";
import { SectionHead } from "./SectionHead";

const { education, awards, courses } = portfolio;
const t = sections.education;

/** Schooling as two terminal windows, then the awards as a system log. */
export function Education() {
  return (
    <section id="education" aria-labelledby="education-title">
      <SectionHead
        id="education-title"
        index={t.index}
        label={t.label}
        meta={`${awards.length} mục`}
        heading={t.heading}
      />

      <div className="edu-grid">
        {education.map((e, i) => (
          <article key={e.school} className="panel edu reveal" style={{ "--d": `${i * 110}ms` } as CSSProperties}>
            <div className="win-head">
              <span className="dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="win-title">{e.period}</span>
            </div>
            <div className="edu-body">
              <h3>{e.school}</h3>
              <p className="edu-degree">{e.degree}</p>
              <ul className="points">
                {e.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>

      <div className="awards reveal">
        <p className="sub-label">
          <span data-decode>{t.awards}</span>
        </p>
        <ol className="award-log">
          {awards.map((a) => (
            <li key={a.date + a.title}>
              <time>{a.date}</time>
              <span className="award-mark" aria-hidden="true" />
              <span className="award-title">{a.title}</span>
              {a.area && <span className="award-area">{a.area}</span>}
            </li>
          ))}
        </ol>
      </div>

      <div className="misc reveal">
        <p className="sub-label">
          <span>{t.courses}</span>
        </p>
        <ul>
          {courses.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
