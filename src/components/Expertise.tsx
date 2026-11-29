import type { CSSProperties } from "react";
import { expertise, type Chip } from "@/content/site";
import { SectionHead } from "./SectionHead";

export function Expertise() {
  const pins = expertise.chips.reduce((n, c) => n + c.pins.length, 0);
  return (
    <section id="expertise" aria-labelledby="expertise-title">
      <SectionHead
        id="expertise-title"
        index={expertise.index}
        label={expertise.label}
        meta={`${expertise.chips.length} ICs · ${pins} pins`}
        heading={expertise.heading}
      />
      <dl className="facts reveal">
        {expertise.facts.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="chips">
        {expertise.chips.map((chip, i) => (
          <ChipPinout key={chip.part} chip={chip} index={i} />
        ))}
      </div>
    </section>
  );
}

/**
 * A skill group drawn as a DIP chip's pinout: pins 1–4 down the left, 5–8 up the right, each
 * labelled with a skill. Hovering the chip powers its pins up one after another.
 */
function ChipPinout({ chip, index }: { chip: Chip; index: number }) {
  const half = Math.ceil(chip.pins.length / 2);
  return (
    <article
      className="chip reveal"
      style={{ "--rows": half, "--d": `${(index % 2) * 110}ms` } as CSSProperties}
      aria-labelledby={`chip-${chip.part}`}
    >
      <div className="chip-body" aria-hidden="true">
        <span className="chip-notch" />
        <span className="chip-dot" />
      </div>
      <div className="chip-core">
        <span className="chip-part" aria-hidden="true">
          {chip.part}
        </span>
        <h3 className="chip-name" id={`chip-${chip.part}`}>
          {chip.name}
        </h3>
        <span className="chip-code" aria-hidden="true">
          {chip.code}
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
  );
}
