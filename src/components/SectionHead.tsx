import type { ReactNode } from "react";

/**
 * A section's title with an optional blue line under it. Centred by default; with `aside` the
 * title sits on the left and the aside (a count, a link) on the right.
 */
export function SectionHead({
  id,
  title,
  sub,
  aside,
}: {
  /** id for the heading, so the section can be labelled by it. */
  id: string;
  title: string;
  sub?: string;
  aside?: ReactNode;
}) {
  return (
    <header className={aside ? "sec-head sec-head-split reveal" : "sec-head reveal"}>
      <div>
        <h2 className="sec-title" id={id}>
          {title}
        </h2>
        {sub && <p className="sec-sub">{sub}</p>}
      </div>
      {aside}
    </header>
  );
}
