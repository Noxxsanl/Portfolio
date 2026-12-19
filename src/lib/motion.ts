/** Browser-only helper: call it from effects or event handlers, never during render. */
export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
