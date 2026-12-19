import { has, portfolio } from "@/content";
import { chrome, footer, sections } from "@/content/ui";
import { CopyButton } from "./CopyButton";
import { external, Icon } from "./Icon";
import { RolePicker } from "./RolePicker";
import { SocialLinks } from "./SocialLinks";

const { profile, contact } = portfolio;
const t = sections.contact;

/** The CVs as buttons, once there is a file for them. */
const cvs = [
  { label: "CV (VI)", href: contact.cvVi },
  { label: "CV (EN)", href: contact.cvEn },
].filter((c) => has(c.href));

/**
 * The closing panel: the goal, the email (its own row, with a copy button), the profiles as icons,
 * the CVs, and a role picker; then the footer.
 */
export function Contact() {
  return (
    <section id="contact" className="band contact" aria-labelledby="contact-title">
      <div className="wrap">
        <div className="contact-panel reveal">
          <div className="contact-main">
            <h2 className="sec-title" id="contact-title">
              {t.title}
            </h2>
            <p className="sec-sub">{t.sub}</p>
            <p className="contact-goal">{profile.goal}</p>
            {has(contact.email) ? (
              <div className="mail-row">
                <a className="mail" href={`mailto:${contact.email}`}>
                  {contact.email}
                </a>
                <CopyButton text={contact.email} label={t.copy} done={t.copied} />
              </div>
            ) : (
              <p className="mail-pending">
                <span className="dot" aria-hidden="true" />
                {t.emailPending}
              </p>
            )}
            <p className="socials-label" id="contact-socials">
              {t.socials}
            </p>
            <SocialLinks labelledBy="contact-socials" withMail={false} className="socials-start" />
            {cvs.length > 0 && (
              <ul className="contact-links">
                {cvs.map((c) => (
                  <li key={c.label}>
                    <a className="btn" href={c.href} {...external(c.href)}>
                      <Icon name="file" />
                      {c.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {has(contact.workMode) && <p className="work-mode">{contact.workMode}</p>}
          </div>
          <RolePicker />
        </div>
      </div>

      <footer className="foot">
        <span>{footer.credit}</span>
        <span>{footer.made}</span>
        <span>{footer.updated}</span>
        <a href="#top" className="text-link">
          {chrome.backToTop} <Icon name="up" />
        </a>
      </footer>
    </section>
  );
}
