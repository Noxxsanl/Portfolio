import { portfolio } from "@/content";
import { sections } from "@/content/ui";
import { Icon } from "./Icon";
import { SectionHead } from "./SectionHead";

const t = sections.experience;

/** Work history, newest first: one card per job along a blue line, the role in blue, dates on the right. */
export function Experience() {
  return (
    <section id="experience" className="band" aria-labelledby="experience-title">
      <div className="wrap">
        <SectionHead id="experience-title" title={t.title} sub={t.sub} />
        <ol className="timeline">
          {portfolio.experience.map((e) => (
            <li key={e.id} id={`x-${e.id}`} className="job reveal">
              <article className="job-card">
                <header className="job-head">
                  <h3 className="job-role">{e.role}</h3>
                  <p className="job-period">
                    <Icon name="calendar" />
                    {e.period}
                  </p>
                </header>
                <p className="job-org">
                  {e.org}
                  {e.orgFull && <span>{e.orgFull}</span>}
                </p>
                {e.project && (
                  <p className="job-project">
                    <span>{t.project}:</span> {e.project}
                  </p>
                )}
                <ul className="bullets">
                  {e.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
                {e.context && <p className="callout">{e.context}</p>}
                {e.note && <p className="callout callout-note">{e.note}</p>}
                <ul className="tags" aria-label={t.stack}>
                  {e.stack.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
