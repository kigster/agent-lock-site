"use client";

import { useCallback, useId, useRef, useState } from "react";
import { SectionLink } from "./section-link";
import { DETAILS } from "./sections";
import { useCurrentPage } from "./use-current-page";
import { useDismiss } from "./use-dismiss";

/**
 * The reference sections, behind one "Details" item, so the bar stays as wide
 * as it was with six links. It opens under its button and closes on a pick,
 * on Escape, and on a click anywhere outside it.
 */
export function DetailsMenu() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const root = useRef<HTMLLIElement>(null);
  const panelId = useId();
  useDismiss(open, close, root);
  // On a page behind it, the button is lit as the bar's current item.
  const current = useCurrentPage();
  const holdsCurrent = DETAILS.some((section) => section.href === `/${current}`);

  return (
    <li ref={root} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
        className="nav-item inline-flex cursor-pointer items-center gap-1 not-data-current:hover:text-ink"
        data-current={holdsCurrent || undefined}
        data-testid="details-menu-button"
      >
        Details
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" focusable="false" className={open ? "rotate-180" : ""}>
          <path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </button>

      <ul
        id={panelId}
        hidden={!open}
        aria-label="Details"
        className="absolute left-1/2 top-full z-50 mt-3 min-w-44 -translate-x-1/2 rounded-control border border-hairline bg-bar py-1.5 shadow-lg"
      >
        {DETAILS.map((section) => (
          <li key={section.href}>
            <SectionLink href={section.href} onClick={close} className="block px-4 py-2 transition-colors not-aria-[current=page]:hover:text-ink">
              {section.label}
            </SectionLink>
          </li>
        ))}
      </ul>
    </li>
  );
}
