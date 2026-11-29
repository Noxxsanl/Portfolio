import { contact, site } from "@/content/site";
import { CopyButton } from "./CopyButton";
import { external, Icon } from "./Icon";
import { SectionHead } from "./SectionHead";
import { Terminal } from "./Terminal";

export function Contact() {
  return (
    <section className="contact" id="contact" aria-labelledby="contact-title">
      <SectionHead
        id="contact-title"
        index={contact.index}
        label={contact.label}
        meta="Channel open"
        heading={contact.heading}
      />
      <div className="contact-grid">
        <div className="contact-main reveal">
          <p className="contact-sub">{contact.sub}</p>
          <div className="mail-row">
            <a className="mail" href={`mailto:${site.email}`}>
              {site.email}
            </a>
            <CopyButton text={site.email} />
          </div>
          <ul className="socials">
            {contact.socials.map((s) => (
              <li key={s.label}>
                <a className="btn" href={s.href} data-magnetic="0.18" {...external(s.href)}>
                  <span>{s.label}</span>
                  <Icon name="arrow" className="arrow" />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="reveal" style={{ ["--d" as string]: "120ms" }}>
          <Terminal />
        </div>
      </div>

      <footer className="foot">
        <span>{contact.footer.credit}</span>
        <span>{contact.footer.made}</span>
        <span className="foot-status">
          <span className="led" aria-hidden="true" />
          {contact.footer.status}
        </span>
        <a href="#top" className="foot-top">
          Back to top <Icon name="up" />
        </a>
      </footer>
    </section>
  );
}
