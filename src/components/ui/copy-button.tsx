"use client";

import { useEffect, useState } from "react";
import { Button } from "./button";

const CONFIRMATION_MS = 1600;

/**
 * Copies `text` to the clipboard. The button says "Copy" until it has, then
 * "Copied" for a moment, so the label always names what just happened.
 */
export function CopyButton({ text, label, className = "" }: { text: string; label: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), CONFIRMATION_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // No clipboard permission: the text stays selectable on the page.
    }
  }

  return (
    <Button
      size="sm"
      onClick={copy}
      aria-label={copied ? `Copied ${label}` : `Copy ${label}`}
      data-copied={copied}
      className={`data-[copied=true]:border-go data-[copied=true]:text-go ${className}`}
    >
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </Button>
  );
}
