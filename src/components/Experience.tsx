import { portfolio } from "@/content";
import { sections } from "@/content/ui";
import { SectionHead } from "./SectionHead";
import { SignalLog } from "./SignalLog";

const t = sections.experience;

/** Work history as a firmware changelog: newest release on top, a signal running down the rail. */
export function Experience() {
  const jobs = portfolio.experience;
  return (
    <section id="experience" aria-labelledby="experience-title">
      <SectionHead
        id="experience-title"
        index={t.index}
        label={t.label}
        meta={t.count(jobs.length)}
        heading={t.heading}
      />
      <SignalLog>
        {jobs.map((e, i) => (
          <li key={e.id} id={`x-${e.id}`} className="log-entry reveal">
            <div className="log-meta">
              <span className="log-ver">v{jobs.length - i}.0</span>
              <span className="log-period">{e.period}</span>
            </div>
            <span className="log-node" aria-hidden="true" />
            <div className="log-body">
              <h3 className="log-role">{e.role}</h3>
              <p className="log-org">
                {e.org}
                {e.orgFull && <span className="log-org-full">{e.orgFull}</span>}
              </p>
              {e.project && (
                <p className="log-project">
                  <span>{t.project}</span>
                  {e.project}
                </p>
              )}
              <ul className="points">
                {e.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
              {e.context && <p className="log-context">{e.context}</p>}
              {e.note && (
                <p className="log-note">
                  <span className="led amber" aria-hidden="true" />
                  {e.note}
                </p>
              )}
              <ul className="tags" aria-label="Công nghệ">
                {e.stack.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </SignalLog>
    </section>
  );
}
