import type { CSSProperties } from "react";
import { has, portfolio } from "@/content";
import { sections } from "@/content/ui";
import { external, Icon } from "./Icon";
import { SectionHead } from "./SectionHead";

const { docs, channels, hobbies } = portfolio;
const t = sections.notes;

/** Self-study write-ups as a grid of small cards, then the content channels beside life off the bench. */
export function Notes() {
  return (
    <section id="notes" className="band" aria-labelledby="notes-title">
      <div className="wrap">
        <SectionHead id="notes-title" title={t.title} sub={t.sub} />

        <h3 className="sub-title reveal">{t.docs}</h3>
        <ul className="doc-grid">
          {docs.map((d, i) => (
            <li key={d.title} className="doc reveal" style={{ "--d": `${(i % 4) * 70}ms` } as CSSProperties}>
              <span className="doc-icon" aria-hidden="true">
                <Icon name="book" />
              </span>
              <p className="doc-title">{d.title}</p>
              <p className="doc-size">{d.size}</p>
              <p className="doc-about">{d.about}</p>
            </li>
          ))}
        </ul>

        <div className="notes-split">
          <div>
            <h3 className="sub-title reveal">{t.channels}</h3>
            <div className="channel-list">
              {channels.map((c, i) => (
                <article key={c.name} className="card channel reveal" style={{ "--d": `${i * 90}ms` } as CSSProperties}>
                  <header className="channel-head">
                    <span className="channel-icon" aria-hidden="true">
                      <Icon name="play" />
                    </span>
                    <div>
                      <h4>{c.name}</h4>
                      {c.handle && <p className="channel-handle">{c.handle}</p>}
                    </div>
                    {has(c.url) && (
                      <a className="channel-link" href={c.url} {...external(c.url)} aria-label={t.open(c.name)}>
                        <Icon name="arrow" />
                      </a>
                    )}
                  </header>
                  <p className="channel-about">{c.about}</p>
                  <ul className="bullets">
                    {c.topics.map((topic) => (
                      <li key={topic}>{topic}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>

          <div>
            <h3 className="sub-title reveal">{t.hobbies}</h3>
            <ul className="hobby-list">
              {hobbies.map((h, i) => (
                <li key={h.name} className="hobby reveal" style={{ "--d": `${(i % 2) * 80}ms` } as CSSProperties}>
                  <b>{h.name}</b>
                  <span>{h.detail}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
