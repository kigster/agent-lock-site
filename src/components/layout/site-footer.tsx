import Link from "next/link";
import { Container } from "@/components/ui";
import { SITE, linkTarget } from "@/lib/site";
import { LogoMark } from "./logo-mark";

const LINKS = [
  { href: SITE.docs, label: "Documentation" },
  { href: SITE.github, label: "Source on GitHub" },
  { href: SITE.rubygems, label: "RubyGems" },
  { href: SITE.changelog, label: "Changelog" },
  { href: SITE.openlanes, label: "OpenLanes" },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-hairline">
      <Container className="flex flex-col gap-8 py-12 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <LogoMark size={24} />
          <p className="text-note text-soft">
            agent-lock is MIT licensed. © 2026 Konstantin Gredeskoul.
          </p>
        </div>
        <nav aria-label="Project links">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-note text-soft">
            {LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} {...linkTarget(link.href)} className="transition-colors hover:text-ink">
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <Link href="/design" className="transition-colors hover:text-ink">
                Design system
              </Link>
            </li>
          </ul>
        </nav>
      </Container>
    </footer>
  );
}
