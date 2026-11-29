import type { Metadata } from "next";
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

/** @returns a section page's title and canonical address */
export function sectionMetadata(id: string): Metadata {
  const section = SECTIONS.find((entry) => entry.href === `/${id}`);
  if (!section) throw new Error(`No section is called ${id}`);
  return { title: `${section.label} | ${SITE.name}`, alternates: { canonical: pathFor(id) } };
}
