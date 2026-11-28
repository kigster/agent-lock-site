import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Commands } from "@/components/sections/commands";
import { Families } from "@/components/sections/families";
import { Hero } from "@/components/sections/hero";
import { Install } from "@/components/sections/install";
import { LockDocument } from "@/components/sections/lock-document";
import { Machines } from "@/components/sections/machines";
import { OpenLanes } from "@/components/sections/openlanes";
import { Refusal } from "@/components/sections/refusal";
import { RubyApi } from "@/components/sections/ruby-api";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <Hero />
        <Refusal />
        <LockDocument />
        <Families />
        <Machines />
        <RubyApi />
        <OpenLanes />
        <Commands />
        <Install />
      </main>
      <SiteFooter />
    </>
  );
}
