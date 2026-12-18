import type { CSSProperties } from "react";
import { ClaimMap } from "@/components/claim-map";
import { TypedHeadline } from "@/components/headline";
import { SectionLink } from "@/components/layout/section-link";
import { C, Container, CopyButton, Panel, TextLink } from "@/components/ui";
import { SITE } from "@/lib/site";

const INSTALL = "gem install agent-lock";

/** A block's place in the hero's opening fade; the footer comes last, at 6. */
const order = (place: number) => ({ "--reveal": place }) as CSSProperties;

export function Hero() {
  return (
    <section id="top" tabIndex={-1} aria-labelledby="hero-title" className="pb-16 pt-10 sm:pb-20 sm:pt-14">
      <Container>
        {/* The headline spans the whole width of the content. */}
        <h1 id="hero-title" className="hero-words text-display uppercase">
          <TypedHeadline lines={SITE.headlineLines} />
        </h1>

        {/* Each block waits for the headline's first check mark, then fades in at its --reveal place. */}
        {/* 72px: the 32px the copy had under the headline, and 40 more. */}
        <div className="mt-18">
          {/* The headline's check mark green, at the tagline step: 40% of the headline. */}
          <h2 className="reveal mb-5 text-tagline text-check" style={order(0)} data-testid="hero-tagline">
            Distributed advisory locking for Agentic Era
          </h2>
          <p className="reveal text-lede" style={order(1)}>
            Normally, two agents working on the same branch will never produce a git conflict. The second writer would simply win, and the first one&rsquo;s
            work is <em>gone</em> without an error anywhere.
          </p>
          <p className="reveal mt-4 text-soft" style={order(2)}>
            agent-lock gives every agent one command to run first, and one reply that says who is already working
            there, since when, and on what.
          </p>

          <Panel
            surface="well"
            className="reveal mt-7 flex max-w-measure items-center justify-between gap-4 py-2.5 pl-4 pr-2.5 font-mono text-note"
            style={order(3)}
          >
            <span>
              <span className="select-none text-soft">$ </span>
              {INSTALL}
            </span>
            <CopyButton text={INSTALL} label="install command" />
          </Panel>

          <div className="reveal mt-5" style={order(4)}>
            <p className="flex flex-wrap gap-x-7 gap-y-2">
              <TextLink prominent href={SITE.docs}>
                API Reference
              </TextLink>
              <TextLink prominent href={SITE.github}>
                Github Source
              </TextLink>
            </p>
            {/* The release a visitor installs today breaks 4.x on Redis, so the hero says so. */}
            <p className="mt-5 text-note text-soft" data-testid="hero-whats-new">
              <span className="font-semibold text-ink">New in 5.0:</span> every lock expires, four hours after its
              last touch by default; holders are judged by the machine and boot they ran on; and Windows joins macOS
              and Linux. On a shared Redis it does not see 4.x locks. In {SITE.version}, a bare{" "}
              <C>alock renew</C> that renews nothing exits 1.{" "}
              <SectionLink href="/whats-new" className="text-link">
                What&rsquo;s new, and how to upgrade
              </SectionLink>
              , or the <TextLink href={SITE.changelog}>changelog</TextLink>.
            </p>
          </div>
        </div>

        <div className="reveal mt-10 sm:mt-12" style={order(5)}>
          <ClaimMap />
          <p className="mt-4 text-note text-soft">
            This is alock&rsquo;s overlap and family rules running in your browser. Click any file or folder to claim it,
            and click a claim of your own to release it. Switch to the frontend agent to see what a child of the dispatcher may
            take that a stranger may not.
          </p>
        </div>
      </Container>
    </section>
  );
}
