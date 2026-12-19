import { has } from "@/content";
import { chrome } from "@/content/ui";
import { external, Icon } from "./Icon";
import { mail, profiles } from "./socials";

/**
 * A row of round icon links to the person's profiles, each taking its network's colour on hover.
 * A profile without a link yet keeps its place, greyed out and dashed, and becomes a real link as
 * soon as portfolio.json has the URL. The email leads the row once there is one, unless the
 * caller shows it elsewhere (`withMail={false}`).
 */
export function SocialLinks({
  label,
  labelledBy,
  withMail = true,
  className,
}: {
  /** The list's name for screen readers, or the id of a visible heading that names it. */
  label?: string;
  labelledBy?: string;
  withMail?: boolean;
  className?: string;
}) {
  const items = withMail && mail ? [mail, ...profiles] : profiles;
  return (
    <ul
      className={className ? `socials ${className}` : "socials"}
      aria-label={labelledBy ? undefined : label}
      aria-labelledby={labelledBy}
    >
      {items.map((s) => (
        <li key={s.id}>
          {has(s.href) ? (
            <a className="social" data-net={s.id} href={s.href} aria-label={s.label} title={s.label} {...external(s.href)}>
              <Icon name={s.icon} />
            </a>
          ) : (
            <span
              className="social is-pending"
              data-net={s.id}
              role="img"
              aria-label={`${s.label}, ${chrome.pending}`}
              title={`${s.label} · ${chrome.pending}`}
            >
              <Icon name={s.icon} />
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
