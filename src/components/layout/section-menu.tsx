"use client";

import { useCallback, useId, useRef, useState } from "react";
import { Button, Container } from "@/components/ui";
import { SectionLink } from "./section-link";
import { DETAILS, PRIMARY } from "./sections";
import type { NavSection } from "./sections";
import { useDismiss } from "./use-dismiss";

/**
 * The section links behind a hamburger, for screens too narrow for the nav.
 * The panel hangs from the bottom of the bar, and closes on a pick, on Escape,
 * and on a click anywhere outside it.
 */
export function SectionMenu({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const root = useRef<HTMLDivElement>(null);
  const panelId = useId();
  useDismiss(open, close, root);

  const links = (sections: readonly NavSection[]) =>
    sections.map((section) => (
      <li key={section.href}>
        <SectionLink href={section.href} onClick={close} className="block py-2.5 text-soft transition-colors not-aria-[current=page]:hover:text-ink">
          {section.label}
        </SectionLink>
      </li>
    ));

  return (
    <div ref={root} className={className}>
      <Button
        size="icon"
        aria-label={open ? "Close the section menu" : "Open the section menu"}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
        data-testid="section-menu-button"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <g stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
            {open ? (
              <>
                <path d="M6 6l12 12" />
                <path d="M18 6L6 18" />
              </>
            ) : (
              <>
                <path d="M4 7h16" />
                <path d="M4 12h16" />
                <path d="M4 17h16" />
              </>
            )}
          </g>
        </svg>
      </Button>

      <nav id={panelId} aria-label="Section menu" hidden={!open} className="absolute inset-x-0 top-full border-b border-hairline bg-bar">
        <Container>
          <ul className="flex flex-col py-2 text-body">{links(PRIMARY)}</ul>
          <p className="border-t border-hairline pt-3 font-mono text-micro text-soft uppercase">Details</p>
          <ul className="flex flex-col pb-2 text-body">{links(DETAILS)}</ul>
        </Container>
      </nav>
    </div>
  );
}
