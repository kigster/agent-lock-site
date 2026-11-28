import type { ReactNode } from "react";
import { CopyButton } from "@/components/copy-button";

/**
 * The dark well every code sample and terminal sits in, in both themes.
 * `copy` is the text the Copy button puts on the clipboard.
 */
export function CodeFrame({
  title,
  copy,
  children,
  className = "",
}: {
  title: string;
  copy?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <figure className={`asphalt overflow-hidden rounded-lg border border-hairline bg-well text-ink ${className}`}>
      <figcaption className="flex min-h-11 items-center justify-between gap-4 border-b border-hairline px-4 py-2 font-mono text-[0.8125rem] text-soft">
        <span>{title}</span>
        {copy ? <CopyButton text={copy} label={title} /> : null}
      </figcaption>
      {children}
    </figure>
  );
}
