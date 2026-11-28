import type { Metadata } from "next";
import { Colour, DesignHeader, Elements, Rules, Shape, Type } from "@/components/design";
import { SiteFooter } from "@/components/layout/site-footer";
import { Container } from "@/components/ui";

// A reference for whoever works on the site, not a page to rank.
export const metadata: Metadata = {
  title: "agent-lock design system",
  description: "The colours, type, shapes and elements the agent-lock site is built from.",
  alternates: { canonical: "/design" },
  robots: { index: false, follow: true },
};

export default function DesignSystem() {
  return (
    <>
      <DesignHeader />
      <main id="main">
        <Container className="pb-16 pt-14 sm:pb-20 sm:pt-20">
          <h1 className="text-headline">Design system</h1>
          <p className="mt-6 max-w-measure text-lede text-soft">
            What the agent-lock site is drawn with. Every value on this page is read from the same source the
            stylesheet is generated from, so it is the current one.
          </p>
        </Container>
        <Colour />
        <Type />
        <Shape />
        <Elements />
        <Rules />
      </main>
      <SiteFooter />
    </>
  );
}
