import { has, portfolio } from "@/content";
import { chrome, footer, sections } from "@/content/ui";
import { CopyButton } from "./CopyButton";
import { external, Icon, type IconName } from "./Icon";
import { SectionHead } from "./SectionHead";
import { Terminal } from "./Terminal";

const { profile, contact, channels } = portfolio;
const t = sections.contact;

type Social = { label: string; href: string; icon: IconName };

/** Only links that are filled in portfolio.json make it onto the page. */
const socials: Social[] = [
  { label: "GitHub", href: contact.github, icon: "github" as const },
  { label: "LinkedIn", href: contact.linkedin, icon: "linkedin" as const },
  { label: "Website", href: contact.website, icon: "globe" as const },
  { label: "CV (VI)", href: contact.cvVi, icon: "file" as const },
  { label: "CV (EN)", href: contact.cvEn, icon: "file" as const },
  ...channels.map((c) => ({ label: c.name, href: c.url, icon: "play" as const })),
].filter((s) => has(s.href));

export function Contact() {
  return (
    <section className="contact" id="contact" aria-labelledby="contact-title">
      <SectionHead id="contact-title" index={t.index} label={t.label} meta={t.meta} heading={t.heading} />
      <div className="contact-grid">
        <div className="contact-main reveal">
          <p className="contact-sub">{profile.goal}</p>
          {has(contact.email) ? (
            <div className="mail-row">
              <a className="mail" href={`mailto:${contact.email}`}>
                {contact.email}
              </a>
              <CopyButton text={contact.email} label={t.copy} done={t.copied} />
            </div>
          ) : (
            <p className="mail-pending">
              <span className="led amber" aria-hidden="true" />
              {t.emailPending}
            </p>
          )}
          {socials.length > 0 && (
            <ul className="socials">
              {socials.map((s) => (
                <li key={s.label}>
                  <a className="btn" href={s.href} data-magnetic="0.18" {...external(s.href)}>
                    <Icon name={s.icon} />
                    <span>{s.label}</span>
                    <Icon name="arrow" className="arrow" />
                  </a>
                </li>
              ))}
            </ul>
          )}
          {has(contact.workMode) && <p className="work-mode">{contact.workMode}</p>}
        </div>
        <div className="reveal" style={{ ["--d" as string]: "120ms" }}>
          <Terminal />
        </div>
      </div>

      <footer className="foot">
        <span>{footer.credit}</span>
        <span>{footer.made}</span>
        <span>{footer.updated}</span>
        <span className="foot-status">
          <span className="led" aria-hidden="true" />
          {footer.status}
        </span>
        <a href="#top" className="foot-top">
          {chrome.backToTop} <Icon name="up" />
        </a>
      </footer>
    </section>
  );
}
