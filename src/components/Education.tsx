import type { CSSProperties } from "react";
import { portfolio } from "@/content";
import { sections } from "@/content/ui";
import { Icon } from "./Icon";
import { SectionHead } from "./SectionHead";

const { education, awards, courses } = portfolio;
const t = sections.education;
const a = sections.awards;

/** Prizes are the entries named "Giải …"; the rest (TOEIC, the Samsung IoT course) are certificates. */
const isPrize = (title: string) => /^giải\b/i.test(title);

/**
 * Two sections. Học vấn: each school on a line down the middle, its name on one side and what
 * stood out on the other, swapping sides as it goes. Chứng chỉ & giải thưởng: one card per prize,
 * certificate and course, each with its kind and date as chips.
 */
export function Education() {
  return (
    <>
      <section id="education" className="band" aria-labelledby="education-title">
        <div className="wrap">
          <SectionHead id="education-title" title={t.title} sub={t.sub} />
          <ol className="edu-line">
            {education.map((e, i) => (
              <li key={e.school} className="edu-item" data-side={i % 2 ? "right" : "left"}>
                <div className="card edu-id reveal">
                  <h3>{e.school}</h3>
                  <p className="edu-degree">{e.degree}</p>
                  <p className="edu-period">{e.period}</p>
                </div>
                <span className="edu-dot" aria-hidden="true" />
                <div className="card edu-detail reveal" style={{ "--d": "120ms" } as CSSProperties}>
                  <p className="card-title">{t.points}</p>
                  <ul className="bullets">
                    {e.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="awards" className="band band-alt" aria-labelledby="awards-title">
        <div className="wrap">
          <SectionHead id="awards-title" title={a.title} sub={a.sub} />
          <ul className="award-grid">
            {awards.map((aw, i) => {
              const prize = isPrize(aw.title);
              return (
                <li key={aw.date + aw.title} className="award-card reveal" style={{ "--d": `${(i % 3) * 90}ms` } as CSSProperties}>
                  <p className="award-top">
                    <span className="badge" data-type={prize ? "award" : "certificate"}>
                      <Icon name={prize ? "award" : "check"} />
                      {prize ? a.award : a.certificate}
                    </span>
                    <span className="date-chip">
                      <Icon name="calendar" />
                      {aw.date}
                    </span>
                  </p>
                  <h3>{aw.title}</h3>
                  {aw.area && <p className="award-area">{aw.area}</p>}
                </li>
              );
            })}
            {courses.map((c, i) => (
              <li key={c} className="award-card reveal" style={{ "--d": `${((awards.length + i) % 3) * 90}ms` } as CSSProperties}>
                <p className="award-top">
                  <span className="badge" data-type="course">
                    <Icon name="cap" />
                    {a.course}
                  </span>
                </p>
                <h3>{c}</h3>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
