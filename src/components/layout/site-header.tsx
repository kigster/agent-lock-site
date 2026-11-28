import { latestRelease } from "@/lib/rubygems";
import { SITE } from "@/lib/site";
import { LogoMark } from "./logo-mark";
import { ThemeToggle } from "./theme-toggle";

const SECTIONS = [
  { href: "#refusal", label: "How it works" },
  { href: "#families", label: "Sub-agents" },
  { href: "#machines", label: "Many machines" },
  { href: "#ruby", label: "Ruby API" },
  { href: "#openlanes", label: "OpenLanes" },
  { href: "#install", label: "Install" },
] as const;

export async function SiteHeader() {
  const release = await latestRelease();

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-ground/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[76rem] items-center gap-6 px-5 sm:px-8">
        <a href="#top" className="flex items-center gap-2.5" aria-label="agent-lock, back to top">
          <LogoMark />
          <span className="text-[1.0625rem] font-extrabold tracking-tight">agent-lock</span>
        </a>

        <nav aria-label="Sections" className="ml-4 hidden lg:block">
          <ul className="flex gap-6 text-[0.9375rem] text-soft">
            {SECTIONS.map((section) => (
              <li key={section.href}>
                <a href={section.href} className="transition-colors hover:text-ink">
                  {section.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-3">
          {release ? (
            <a
              href={SITE.rubygems}
              className="hidden rounded border border-hairline px-2.5 py-1 font-mono text-[0.8125rem] text-soft transition-colors hover:border-soft hover:text-ink sm:block"
              aria-label={`Version ${release.version} on RubyGems`}
              data-testid="gem-version"
            >
              v{release.version}
            </a>
          ) : null}
          <a
            href={SITE.github}
            className="rounded border border-hairline px-3 py-1.5 text-[0.9375rem] transition-colors hover:border-soft"
          >
            GitHub
          </a>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
