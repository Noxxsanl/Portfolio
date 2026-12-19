import type { CSSProperties } from "react";
import { portfolio } from "@/content";
import { sections } from "@/content/ui";
import { Icon } from "./Icon";
import { SectionHead } from "./SectionHead";

const { profile, skills } = portfolio;
const t = sections.expertise;

/**
 * The core stack up top, then each skill group as a fold-out row (the first one open), the full
 * table as a last row, and three small cards: learning now, languages, soft skills.
 */
export function Expertise() {
  return (
    <section id="expertise" className="band band-alt" aria-labelledby="expertise-title">
      <div className="wrap narrow">
        <SectionHead id="expertise-title" title={t.title} sub={t.sub} />

        <div className="core reveal">
          <p className="core-label">{t.core}</p>
          <ul className="tags tags-blue">
            {profile.coreStack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>

        <div className="accordion reveal">
          {skills.layers.map((layer, i) => (
            <details key={layer.part} className="acc" open={i === 0}>
              <summary>
                <span className="acc-title">{layer.name}</span>
                <span className="acc-count">{layer.pins.length}</span>
                <Icon name="chevron" className="chev" />
              </summary>
              <div className="acc-body">
                <ul className="tags">
                  {layer.pins.map((pin) => (
                    <li key={pin}>{pin}</li>
                  ))}
                </ul>
                <p className="used">
                  <span>{t.usedIn}:</span> {layer.usedIn}
                </p>
              </div>
            </details>
          ))}
          <details className="acc">
            <summary>
              <span className="acc-title">{t.table}</span>
              <span className="acc-count">{skills.groups.length}</span>
              <Icon name="chevron" className="chev" />
            </summary>
            <div className="acc-body">
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      {t.tableCols.map((c) => (
                        <th key={c} scope="col">
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {skills.groups.map((g) => (
                      <tr key={g.name}>
                        <th scope="row">{g.name}</th>
                        <td>{g.items}</td>
                        <td>{g.usedIn}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </details>
        </div>

        <div className="skill-cards">
          {[
            { title: t.learning, items: skills.learning },
            { title: t.languages, items: skills.languages },
            { title: t.soft, items: skills.soft },
          ].map((c, i) => (
            <div key={c.title} className="card reveal" style={{ "--d": `${i * 90}ms` } as CSSProperties}>
              <h3 className="card-title">{c.title}</h3>
              <ul className="bullets">
                {c.items.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
