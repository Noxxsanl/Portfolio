import type { CSSProperties } from "react";
import { has, portfolio } from "@/content";
import { sections, terminal } from "@/content/ui";
import { external, Icon } from "./Icon";
import { SectionHead } from "./SectionHead";

const { docs, channels, hobbies } = portfolio;
const t = sections.notes;

/** Self-study write-ups as a directory listing, the content channels, and life off the bench. */
export function Notes() {
  return (
    <section id="notes" aria-labelledby="notes-title">
      <SectionHead
        id="notes-title"
        index={t.index}
        label={t.label}
        meta={`${docs.length} bộ tài liệu`}
        heading={t.heading}
      />

      <div className="notes-grid">
        <div className="panel files reveal">
          <div className="win-head">
            <span className="dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="win-title">{t.docsPath}</span>
            <span className="win-meta" aria-hidden="true">
              {t.docs}
            </span>
          </div>
          <p className="files-cmd" aria-hidden="true">
            <span className="t-prompt">
              {terminal.user}@{terminal.host}:~$
            </span>
            ls -lh {t.docsPath}
          </p>
          <ul className="file-list" aria-label={t.docs}>
            {docs.map((d) => (
              <li key={d.title} className="file">
                <span className="file-icon" aria-hidden="true" />
                <span className="file-name">{d.title}</span>
                <span className="file-size">{d.size}</span>
                <span className="file-about">{d.about}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="channels">
          <p className="sub-label reveal">
            <span data-decode>{t.channels}</span>
          </p>
          {channels.map((c, i) => (
            <article key={c.name} className="panel channel reveal" style={{ "--d": `${i * 110}ms` } as CSSProperties}>
              <header className="channel-head">
                <span className="channel-icon" aria-hidden="true">
                  <Icon name="play" />
                </span>
                <h3>{c.name}</h3>
                {c.handle && <span className="channel-handle">{c.handle}</span>}
                {has(c.url) && (
                  <a className="channel-link" href={c.url} {...external(c.url)} aria-label={`Mở ${c.name}`}>
                    <Icon name="arrow" />
                  </a>
                )}
              </header>
              <p className="channel-about">{c.about}</p>
              <ul className="topics">
                {c.topics.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>

      <div className="hobbies reveal">
        <p className="sub-label">
          <span data-decode>{t.hobbies}</span>
        </p>
        <ul>
          {hobbies.map((h) => (
            <li key={h.name}>
              <b>{h.name}</b>
              <span>{h.detail}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
