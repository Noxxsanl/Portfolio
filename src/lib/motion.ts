/** Browser-only helpers: call them from effects or event handlers, never during render. */

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** A mouse or trackpad rather than touch: gates the cursor-driven effects. */
export function hasFinePointer() {
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}
