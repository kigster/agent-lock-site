import { SITE } from "@/lib/site";
import { LogoMark } from "./logo-mark";

const LINKS = [
  { href: SITE.github, label: "Source on GitHub" },
  { href: SITE.rubygems, label: "RubyGems" },
  { href: SITE.apiDocs, label: "API reference" },
  { href: SITE.changelog, label: "Changelog" },
  { href: SITE.openlanes, label: "OpenLanes" },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-hairline">
      <div className="mx-auto flex max-w-[76rem] flex-col gap-8 px-5 py-12 sm:px-8 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <LogoMark size={24} />
          <p className="text-[0.9375rem] text-soft">
            agent-lock is MIT licensed. © 2026 Konstantin Gredeskoul.
          </p>
        </div>
        <nav aria-label="Project links">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem] text-soft">
            {LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="transition-colors hover:text-ink">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
