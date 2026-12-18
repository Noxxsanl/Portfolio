import type { CSSProperties } from "react";
import { portfolio, type SkillLayer } from "@/content";
import { sections } from "@/content/ui";
import { pad } from "@/lib/text";
import { SectionHead } from "./SectionHead";

const { skills } = portfolio;
const t = sections.expertise;

export function Expertise() {
  const pins = skills.layers.reduce((n, c) => n + c.pins.length, 0);
  return (
    <section id="expertise" aria-labelledby="expertise-title">
      <SectionHead
        id="expertise-title"
        index={t.index}
        label={t.label}
        meta={`${skills.layers.length} IC · ${pins} chân`}
        heading={t.heading}
      />

      <div className="chips">
        {skills.layers.map((chip, i) => (
          <ChipPinout key={chip.part} chip={chip} index={i} />
        ))}
      </div>

      <div className="skill-extra">
        <div className="panel skill-card reveal">
          <p className="sub-label">
            <span className="led amber" aria-hidden="true" />
            <span data-decode>{t.learning}</span>
          </p>
          <ul className="bullets">
            {skills.learning.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
        <div className="panel skill-card reveal" style={{ "--d": "110ms" } as CSSProperties}>
          <p className="sub-label">
            <span data-decode>{t.languages}</span>
          </p>
          <ul className="bullets">
            {skills.languages.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <p className="sub-label">
            <span data-decode>{t.soft}</span>
          </p>
          <ul className="bullets">
            {skills.soft.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      </div>

      <details className="datasheet reveal">
        <summary>
          <span className="chev" aria-hidden="true">
            ▸
          </span>
          {t.table}
          <span className="datasheet-count">{skills.groups.length}</span>
        </summary>
        <div className="datasheet-scroll">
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
              {skills.groups.map((g, i) => (
                <tr key={g.name}>
                  <th scope="row">
                    <span className="pin-no">{pad(i + 1)}</span>
                    {g.name}
                  </th>
                  <td>{g.items}</td>
                  <td>{g.usedIn}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}

/**
 * A layer of the stack drawn as a DIP chip's pinout: pins 1–4 down the left, 5–8 up the right,
 * each labelled with a skill, and under it where those skills were used. Hovering the chip powers
 * its pins up one after another.
 */
function ChipPinout({ chip, index }: { chip: SkillLayer; index: number }) {
  const half = Math.ceil(chip.pins.length / 2);
  const id = `chip-${chip.part}`;
  return (
    <figure className="chip-wrap reveal" style={{ "--d": `${(index % 2) * 110}ms` } as CSSProperties}>
      <article className="chip" style={{ "--rows": half } as CSSProperties} aria-labelledby={id}>
        <div className="chip-body" aria-hidden="true">
          <span className="chip-notch" />
          <span className="chip-dot" />
        </div>
        <div className="chip-core">
          <span className="chip-part" aria-hidden="true">
            {chip.part}
          </span>
          <h3 className="chip-name" id={id}>
            {chip.name.split(" / ").map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h3>
          <span className="chip-code" aria-hidden="true">
            DIP-{chip.pins.length}
          </span>
        </div>
        <ul className="chip-pins" role="list">
          {chip.pins.map((pin, k) => {
            const left = k < half;
            // Like a real DIP package, numbering runs down the left side and back up the right.
            const row = left ? k : chip.pins.length - 1 - k;
            return (
              <li
                key={pin}
                role="listitem"
                className={left ? "pin pin-l" : "pin pin-r"}
                style={{ "--row": row + 2, "--k": k } as CSSProperties}
              >
                <span className="pin-label">{pin}</span>
                <span className="pin-lead" aria-hidden="true" />
                <span className="pin-num" aria-hidden="true">
                  {k + 1}
                </span>
              </li>
            );
          })}
        </ul>
      </article>
      <figcaption className="chip-used">
        <span>{t.usedIn}</span>
        {chip.usedIn}
      </figcaption>
    </figure>
  );
}
