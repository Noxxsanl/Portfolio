"use client";

import { portfolio } from "@/content";
import { sections } from "@/content/ui";
import { setFocus, useFocus } from "@/lib/focus";
import { prefersReducedMotion } from "@/lib/motion";
import { Icon } from "./Icon";

const t = sections.contact;

/**
 * "Which role are you hiring for?" — one button per focus profile in portfolio.json. Choosing one
 * tunes the page for that role (?focus=… in the URL, the best-fitting projects first, the hero's
 * role line) and takes the reader up to the projects.
 */
export function RolePicker() {
  const focus = useFocus();

  const pick = (id: string) => {
    setFocus(id);
    document.getElementById("work")?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  return (
    <div className="roles">
      <p className="roles-title">{t.roles}</p>
      <p className="roles-note">{t.rolesNote}</p>
      <ul className="role-list">
        {portfolio.focus.map((f) => (
          <li key={f.id}>
            <button type="button" aria-pressed={focus?.id === f.id} onClick={() => pick(f.id)}>
              <span>{f.headline}</span>
              <Icon name="arrow" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
