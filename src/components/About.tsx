import type { CSSProperties } from "react";
import { portfolio } from "@/content";
import { sections } from "@/content/ui";
import { pad } from "@/lib/text";
// HIDDEN (six-layer matrix): uncomment this and the two other HIDDEN lines below to show it again.
// import { LayerMatrix } from "./LayerMatrix";
import { SectionHead } from "./SectionHead";

const { profile, strengths } = portfolio;
const t = sections.about;

/**
 * Who, in full: the long bio beside the key facts, then the four strengths. The six-layer matrix
 * ("Dự án phủ đủ 6 tầng, từ vi mạch đến AI") is hidden for now; its data stays in portfolio.json.
 */
export function About() {
  return (
    <section id="about" aria-labelledby="about-title">
      <SectionHead
        id="about-title"
        index={t.index}
        label={t.label}
        // HIDDEN (six-layer matrix): the "6 tầng · 11 dự án" readout belongs to the matrix.
        // meta={`${portfolio.layers.columns.length} ${t.coverage} · ${portfolio.layers.rows.length} dự án`}
        heading={t.heading}
      />

      <div className="about-grid">
        <div className="about-bio reveal">
          <p className="lede">{profile.positioning}</p>
          {profile.bio.map((p) => (
            <p key={p.slice(0, 32)}>{p}</p>
          ))}
        </div>
        <dl className="about-facts reveal" style={{ "--d": "120ms" } as CSSProperties}>
          {profile.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>
                <strong>{f.value}</strong>
                {f.detail && <span>{f.detail}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <p className="sub-label reveal">
        <span data-decode>{t.strengths}</span>
      </p>
      <ol className="strengths">
        {strengths.map((s, i) => (
          <li key={s.title} className="strength reveal" style={{ "--d": `${i * 90}ms` } as CSSProperties}>
            <span className="strength-no" aria-hidden="true">
              {pad(i + 1)}
            </span>
            <h3>{s.title}</h3>
            <p>{s.body}</p>
            <p className="strength-ev">
              <span>{t.evidence}</span>
              {s.evidence}
            </p>
          </li>
        ))}
      </ol>

      {/* HIDDEN (six-layer matrix): "Dự án phủ đủ 6 tầng, từ vi mạch đến AI" */}
      {/* <LayerMatrix /> */}
    </section>
  );
}
