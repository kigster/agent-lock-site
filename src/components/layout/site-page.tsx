import type { Metadata, ResolvingMetadata } from "next";
import { Commands } from "@/components/sections/commands";
import { Discussion } from "@/components/sections/discussion";
import { Families } from "@/components/sections/families";
import { Hero } from "@/components/sections/hero";
import { Install } from "@/components/sections/install";
import { LockDocument } from "@/components/sections/lock-document";
import { Machines } from "@/components/sections/machines";
import { OpenLanes } from "@/components/sections/openlanes";
import { Refusal } from "@/components/sections/refusal";
import { RubyApi } from "@/components/sections/ruby-api";
import { WhatsNew } from "@/components/sections/whats-new";
import { SITE } from "@/lib/site";
import { pathFor } from "./pages";
import { SECTIONS } from "./sections";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

/**
 * The whole site is one page, served at `/` and at each section's path. Every
 * section is rendered on every path; the script in the layout shows only the
 * one the path names, so switching between them loads nothing. Each path is
 * its own static route (src/app/<id>/page.tsx), so nothing reads params, and
 * any other path is a real 404.
 */
export function SitePage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <Hero />
        <WhatsNew />
        <Machines />
        <LockDocument />
        <Families />
        <Refusal />
        <RubyApi />
        <OpenLanes />
        <Commands />
        <Install />
        <Discussion />
      </main>
      <SiteFooter />
    </>
  );
}

/**
 * A section page's title, description and address, for search engines and link
 * previews. Next.js replaces a parent's `openGraph` and `twitter` objects rather
 * than merging into them, so the share images the root resolved from its image
 * files are carried over by hand; without them a section's preview has no card.
 *
 * @param id the section's path, without its slash
 * @returns the page's generateMetadata
 */
export function sectionMetadata(id: string) {
  const section = SECTIONS.find((entry) => entry.href === `/${id}`);
  if (!section) throw new Error(`No section is called ${id}`);
  const title = `${section.label} | ${SITE.name}`;
  const { description } = section;
  const url = pathFor(id);

  return async function generateMetadata(_props: unknown, parent: ResolvingMetadata): Promise<Metadata> {
    const { openGraph, twitter } = await parent;
    return {
      title,
      description,
      alternates: { canonical: url },
      openGraph: { type: "website", title, description, url, siteName: SITE.name, locale: "en_US", images: openGraph?.images },
      twitter: { card: "summary_large_image", title, description, images: twitter?.images },
    };
  };
}
