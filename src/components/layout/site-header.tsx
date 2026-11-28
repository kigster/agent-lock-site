import { Button, TopBar } from "@/components/ui";
import { latestRelease } from "@/lib/rubygems";
import { SITE } from "@/lib/site";
import { LogoMark } from "./logo-mark";
import { SectionLink } from "./section-link";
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
    <TopBar>
        <SectionLink href="#top" className="flex items-center gap-2.5" aria-label="agent-lock, back to top">
          <LogoMark />
          <span className="text-body font-extrabold tracking-tight">agent-lock</span>
        </SectionLink>

        <nav aria-label="Sections" className="ml-4 hidden lg:block">
          <ul className="flex gap-6 text-note text-soft">
            {SECTIONS.map((section) => (
              <li key={section.href}>
                <SectionLink href={section.href} className="transition-colors hover:text-ink">
                  {section.label}
                </SectionLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-3">
          {release ? (
            <Button
              href={SITE.rubygems}
              size="sm"
              mono
              className="hidden sm:block"
              aria-label={`Version ${release.version} on RubyGems`}
              data-testid="gem-version"
            >
              v{release.version}
            </Button>
          ) : null}
          <Button href={SITE.github}>GitHub</Button>
          <ThemeToggle />
        </div>
    </TopBar>
  );
}
