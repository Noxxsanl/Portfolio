"use client";

import { useEffect, useState } from "react";
import { Icon } from "./Icon";

/** Copies `text` to the clipboard and says so for a moment. */
export function CopyButton({ text, label, done }: { text: string; label: string; done: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // clipboard blocked (insecure context, permissions): the mailto link still works
    }
  };

  return (
    <button type="button" className="copy-btn" onClick={copy} data-copied={copied || undefined}>
      <Icon name={copied ? "check" : "copy"} />
      <span aria-live="polite">{copied ? done : label}</span>
    </button>
  );
}
