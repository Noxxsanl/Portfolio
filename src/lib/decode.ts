/**
 * "Decoding" text: a label's characters start as random glyphs and lock into place left to
 * right. Meant for short single-line mono labels — in a monospace font nothing reflows while
 * it runs. Browser-only; call from effects.
 */

const GLYPHS = "01<>/\\#%&*+=$ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const noise = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];

/**
 * Runs the effect on an element whose only child is a text node, and returns a function that
 * stops it early (leaving the real text). The node itself is edited rather than replaced, so React
 * keeps its reference and can still update it later.
 */
export function decodeText(el: Element, { delay = 0, duration = 650 } = {}): () => void {
  const node = el.childNodes.length === 1 ? el.firstChild : null;
  if (!node || node.nodeType !== Node.TEXT_NODE) return () => {};
  const text = node.nodeValue ?? "";
  const scramble = (locked: number) => {
    let out = text.slice(0, locked);
    for (let i = locked; i < text.length; i++) out += text[i] === " " ? " " : noise();
    node.nodeValue = out;
  };

  scramble(0); // show noise straight away, even while waiting out the delay
  let raf = 0;
  const start = performance.now() + delay;
  const tick = (now: number) => {
    const t = (now - start) / duration;
    if (t >= 1) {
      node.nodeValue = text;
      return;
    }
    if (t >= 0) scramble(Math.floor(text.length * t));
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(raf);
    node.nodeValue = text;
  };
}
