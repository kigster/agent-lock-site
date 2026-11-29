import { Button, TopBar } from "@/components/ui";
import { latestRelease } from "@/lib/rubygems";
import { SITE } from "@/lib/site";
import { HorizontalLogo, SquareLogo } from "./brand-logo";
import { DetailsMenu } from "./details-menu";
import { PageSync } from "./page-sync";
import { SectionLink } from "./section-link";
import { SectionMenu } from "./section-menu";
import { DETAILS, SECTIONS } from "./sections";
import { ThemeToggle } from "./theme-toggle";

export async function SiteHeader() {
  const release = await latestRelease();

  return (
    <TopBar>
        <PageSync />
        <SectionLink href="/" className="brand-logo flex shrink-0 items-center" aria-label="agent-lock, back to top">
          <SquareLogo className="lg:hidden" />
          <HorizontalLogo className="hidden lg:flex" />
        </SectionLink>

        <nav aria-label="Sections" className="ml-4 hidden lg:block">
          <ul className="flex gap-4 whitespace-nowrap text-note text-soft xl:gap-6">
            {/* The Details menu stands where its first section would. */}
            {SECTIONS.map((section) =>
              section.details ? (
                section === DETAILS[0] ? <DetailsMenu key="details" /> : null
              ) : (
                <li key={section.href}>
                  <SectionLink href={section.href} className="transition-colors hover:text-ink">
                    {section.label}
                  </SectionLink>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-3">
          {release ? (
            <Button
              href={SITE.rubygems}
              size="sm"
              mono
              // Between lg and xl the full nav takes its room.
              className="hidden sm:block lg:hidden xl:block"
              aria-label={`Version ${release.version} on RubyGems`}
              data-testid="gem-version"
            >
              v{release.version}
            </Button>
          ) : null}
          <Button href={SITE.github}>GitHub</Button>
          <ThemeToggle />
          <SectionMenu className="lg:hidden" />
        </div>
    </TopBar>
  );
}
