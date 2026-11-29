import type { CSSProperties } from "react";
import { Container } from "@/components/ui";
import { SITE, linkTarget } from "@/lib/site";
import { HorizontalLogo, logoHeightFor } from "./brand-logo";

// The footer line is set in text-note, 15px; the logo's letters match it.
const LINE = 15;

const LINKS = [
  { href: SITE.docs, label: "Documentation" },
  { href: SITE.github, label: "Source on GitHub" },
  { href: SITE.rubygems, label: "RubyGems" },
  { href: SITE.changelog, label: "Changelog" },
  { href: SITE.openlanes, label: "OpenLanes" },
] as const;

export function SiteFooter() {
  return (
    <footer className="reveal border-t border-hairline" style={{ "--reveal": 6 } as CSSProperties}>
      {/* Centred at every width: the licence line, and the links under it. */}
      <Container className="flex flex-col items-center gap-4 py-12 text-center">
        {/* The horizontal logo is the sentence's first word, on its baseline. */}
        <p className="text-note text-soft" data-testid="footer-license">
          <HorizontalLogo height={logoHeightFor(LINE)} inline className="mr-1.5" />
          <span className="sr-only">agent-lock. </span>
          Copyright © 2026{" "}
          <a href="https://kig.re" target="_blank" rel="canonical noopener noreferrer" className="transition-colors hover:text-ink">
            Konstantin Gredeskoul
          </a>
          , distributed under MIT license.
        </p>
        <nav aria-label="Project links">
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-note text-soft">
            {LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} {...linkTarget(link.href)} className="transition-colors hover:text-ink">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </footer>
  );
}
