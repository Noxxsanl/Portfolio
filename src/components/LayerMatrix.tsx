import type { CSSProperties } from "react";
import { portfolio } from "@/content";

const { columns, rows, title, caption } = portfolio.layers;

/**
 * Projects × the six layers of an electronic product, silicon on the left, the user on the right.
 * Each lit LED is a layer the project touches, and a trace runs between a row's outermost lit
 * LEDs, so the span of a project reads at a glance. Hover a row or a column header to trace it.
 */
export function LayerMatrix() {
  return (
    <figure className="matrix reveal">
      <figcaption className="sub-label">
        <span data-decode>{title}</span>
      </figcaption>
      <div className="mx" role="table" aria-label={title}>
        <div className="mx-row mx-head" role="row">
          <span className="mx-label" role="columnheader">
            Dự án
          </span>
          {columns.map((c, i) => (
            <span
              key={c.name}
              className="mx-col"
              role="columnheader"
              data-c={i}
              title={c.name}
              style={{ "--col": i + 2 } as CSSProperties}
            >
              <span className="mx-col-no" aria-hidden="true">
                L{i + 1}
              </span>
              <span className="mx-col-name">{c.short}</span>
            </span>
          ))}
          <span className="mx-count" role="columnheader">
            Tầng
          </span>
        </div>
        {rows.map((r) => {
          const lit = r.cells.flatMap((v, i) => (v ? [i] : []));
          const first = lit[0] ?? 0;
          const last = lit[lit.length - 1] ?? 0;
          const style = {
            "--c1": first + 2,
            "--c2": last + 3,
            "--n": last - first + 1,
          } as CSSProperties;
          return (
            <div key={r.label} className="mx-row" role="row" style={style} data-full={lit.length >= 5 || undefined}>
              <span className="mx-label" role="rowheader">
                {r.label}
              </span>
              {r.cells.map((v, i) => (
                <span
                  key={columns[i].name}
                  className={v ? "mx-cell on" : "mx-cell"}
                  role="cell"
                  data-c={i}
                  style={{ "--col": i + 2 } as CSSProperties}
                  aria-label={`${columns[i].name}: ${v ? "có" : "không"}`}
                >
                  <i />
                </span>
              ))}
              <span className="mx-count" role="cell">
                {lit.length}/{columns.length}
              </span>
              {lit.length > 1 && <span className="mx-span" aria-hidden="true" />}
            </div>
          );
        })}
      </div>
      <p className="mx-caption">{caption}</p>
    </figure>
  );
}
