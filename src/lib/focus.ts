"use client";

import { useSyncExternalStore } from "react";
import { focusById } from "@/content";

/**
 * The portfolio's "focus" lives in the URL (?focus=ai), so a link sent for one kind of role opens
 * already tuned for it: the hero headline and the project order follow it. The server always
 * renders the full portfolio; the browser switches right after hydration.
 */
const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("popstate", onChange);
  };
}

const read = () => new URLSearchParams(window.location.search).get("focus") ?? "";

/** The active focus id ("" = everything). */
export function useFocusId() {
  return useSyncExternalStore(subscribe, read, () => "");
}

/** The active focus profile, or null. */
export function useFocus() {
  return focusById(useFocusId());
}

/** Switches focus and rewrites the URL in place, so the address bar stays shareable. */
export function setFocus(id: string) {
  const url = new URL(window.location.href);
  if (id) url.searchParams.set("focus", id);
  else url.searchParams.delete("focus");
  window.history.replaceState(window.history.state, "", url);
  listeners.forEach((notify) => notify());
}
