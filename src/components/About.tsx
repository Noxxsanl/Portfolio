import type { CSSProperties } from "react";
import { portfolio } from "@/content";
import { sections } from "@/content/ui";
import { pad } from "@/lib/text";
import { Icon } from "./Icon";
// HIDDEN (six-layer matrix): uncomment this and the other HIDDEN line below to show it again.
// import { LayerMatrix } from "./LayerMatrix";
import { SectionHead } from "./SectionHead";

const { profile, highlights, strengths } = portfolio;
const t = sections.about;

/**
 * Who, in full: the bio as a single readable column, the key facts as four small cards, the
 * highlights, then the four strengths. The six-layer matrix ("Dự án phủ đủ 6 tầng, từ vi mạch đến
 * AI") is hidden for now; its data stays in portfolio.json.
 */
export function About() {
  return (
    <section id="about" className="band band-alt" aria-labelledby="about-title">
      <div className="wrap">
        <SectionHead id="about-title" title={t.title} sub={t.sub} />

        <div className="prose reveal">
          <p className="lede">{profile.positioning}</p>
          {profile.bio.map((p) => (
            <p key={p.slice(0, 32)}>{p}</p>
          ))}
          <p className="inline-links">
            <a className="text-link" href="#work">
              {t.links.work}
              <Icon name="arrowRight" />
            </a>
            <a className="text-link" href="#contact">
              {t.links.contact}
              <Icon name="arrowRight" />
            </a>
          </p>
        </div>

        <dl className="facts">
          {profile.facts.map((f, i) => (
            <div key={f.label} className="fact reveal" style={{ "--d": `${i * 80}ms` } as CSSProperties}>
              <dt>{f.label}</dt>
              <dd>
                <strong>{f.value}</strong>
                {f.detail && <span>{f.detail}</span>}
              </dd>
            </div>
          ))}
        </dl>

        <div className="highlights reveal">
          <h3 className="sub-title">{t.highlights}</h3>
          <ul className="pill-list">
            {highlights.map((h) => (
              <li key={h}>
                <Icon name="check" />
                {h}
              </li>
            ))}
          </ul>
        </div>

        <h3 className="sub-title strengths-title reveal">{t.strengths}</h3>
        <ol className="strengths">
          {strengths.map((s, i) => (
            <li key={s.title} className="strength reveal" style={{ "--d": `${(i % 2) * 90}ms` } as CSSProperties}>
              <span className="num" aria-hidden="true">
                {pad(i + 1)}
              </span>
              <h4>{s.title}</h4>
              <p>{s.body}</p>
              <p className="evidence">
                <span>{t.evidence}:</span> {s.evidence}
              </p>
            </li>
          ))}
        </ol>

        {/* HIDDEN (six-layer matrix): "Dự án phủ đủ 6 tầng, từ vi mạch đến AI" */}
        {/* <LayerMatrix /> */}
      </div>
    </section>
  );
}
