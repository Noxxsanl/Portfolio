import { ScrubText } from "./ScrubText";

/**
 * A section's header: a pin-numbered label on a short trace, then the big heading, whose words
 * light up as it scrolls through the screen (*starred* words in lime).
 */
export function SectionHead({
  id,
  index,
  label,
  meta,
  heading,
}: {
  /** id for the heading, so the section can be labelled by it. */
  id: string;
  index: string;
  label: string;
  /** Small readout on the right, e.g. "05 modules". */
  meta?: string;
  heading: string;
}) {
  return (
    <header className="sec-head">
      <p className="sec-label reveal">
        <span className="sec-idx">{index}</span>
        <span className="sec-trace" aria-hidden="true" />
        <span data-decode>{label}</span>
        {meta && (
          <span className="sec-meta" data-decode>
            {meta}
          </span>
        )}
      </p>
      <h2 className="sec-title" id={id}>
        <ScrubText text={heading} />
      </h2>
    </header>
  );
}
