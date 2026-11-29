import { experience } from "@/content/site";
import { SectionHead } from "./SectionHead";
import { SignalLog } from "./SignalLog";

/** Career as a firmware changelog: newest release on top, a signal running down the rail. */
export function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title">
      <SectionHead
        id="experience-title"
        index={experience.index}
        label={experience.label}
        meta={`${experience.entries.length} releases`}
        heading={experience.heading}
      />
      <SignalLog>
        {experience.entries.map((e) => (
          <li key={e.version} className="log-entry reveal" data-current={e.current || undefined}>
            <div className="log-meta">
              <span className="log-ver">{e.version}</span>
              <span className="log-period">{e.period}</span>
              {e.current && <span className="log-badge">Current</span>}
            </div>
            <span className="log-node" aria-hidden="true" />
            <div className="log-body">
              <h3 className="log-role">{e.role}</h3>
              <p className="log-org">{e.org}</p>
              <ul className="points">
                {e.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
              <ul className="tags" aria-label="Tools">
                {e.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </SignalLog>
    </section>
  );
}
