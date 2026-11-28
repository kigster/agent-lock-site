import Link from "next/link";
import { LogoMark } from "@/components/layout/logo-mark";
import { SectionLink } from "@/components/layout/section-link";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { TopBar } from "@/components/ui";

const SECTIONS = [
  { href: "#colour", label: "Colour" },
  { href: "#type", label: "Type" },
  { href: "#shape", label: "Shape" },
  { href: "#elements", label: "Elements" },
  { href: "#rules", label: "Rules" },
] as const;

/** The reference page's own header: the landing page's links point at sections this page lacks. */
export function DesignHeader() {
  return (
    <TopBar>
        <Link href="/" className="flex items-center gap-2.5" aria-label="agent-lock, back to the site">
          <LogoMark />
          <span className="text-body font-extrabold tracking-tight">agent-lock</span>
        </Link>

        <nav aria-label="Sections" className="ml-4 hidden md:block">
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

        <div className="ml-auto">
          <ThemeToggle />
        </div>
    </TopBar>
  );
}
