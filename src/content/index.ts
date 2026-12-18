import data from "./portfolio.json";
import type { Focus, Portfolio, Project } from "./types";

/** Everything about the person, from portfolio.json — checked against the Portfolio type here. */
export const portfolio: Portfolio = data;

export type * from "./types";

/** The focus profile for an id from the URL, or null for the full portfolio. */
export function focusById(id: string | null | undefined): Focus | null {
  return portfolio.focus.find((f) => f.id === id) ?? null;
}

/**
 * The projects to show for a focus: those carrying one of its tags, with its hand-picked projects
 * first (in its order) and the rest in their usual order. No focus = every project.
 */
export function projectsFor(focus: Focus | null): Project[] {
  const all = portfolio.projects;
  if (!focus) return all;
  const rank = (p: Project) => {
    const i = focus.projects.indexOf(p.slug);
    return i === -1 ? focus.projects.length + all.indexOf(p) : i;
  };
  return all
    .filter((p) => focus.projects.includes(p.slug) || p.tags.some((t) => focus.tags.includes(t)))
    .sort((a, b) => rank(a) - rank(b));
}

/** Links that are actually filled in, so empty ones never render as dead buttons. */
export const has = (value: string | undefined | null): value is string => !!value && value.trim() !== "";
