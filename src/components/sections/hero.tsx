import { ClaimMap } from "@/components/claim-map";
import { Container, CopyButton, Panel, TextLink } from "@/components/ui";
import { SITE } from "@/lib/site";

const INSTALL = "gem install agent-lock";

// The soft edge around the headline: its letters grown by half a pixel,
// blurred, and laid under them. A text-shadow cannot do it, since on text filled by a
// clipped background the shadow paints over the fill instead of behind it.
// The edge's colour and strength are in globals.css, where the theme is known.
function HeadlineEdge() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <filter id="headline-edge" colorInterpolationFilters="sRGB">
        {/* Grows the letters by 0.5px. feMorphology only grows by whole pixels,
            so the shape is blurred by 0.5px and cut off where that blur has
            fallen to 16%, which is half a pixel out from the edge. */}
        <feGaussianBlur in="SourceAlpha" stdDeviation="0.5" />
        <feComponentTransfer>
          <feFuncA type="linear" slope="8" intercept="-0.77" />
        </feComponentTransfer>
        <feGaussianBlur stdDeviation="1.5" result="soft" />
        <feFlood className="headline-edge-ink" />
        <feComposite in2="soft" operator="in" />
        <feMerge>
          <feMergeNode />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </svg>
  );
}

export function Hero() {
  return (
    <section id="top" tabIndex={-1} aria-labelledby="hero-title" className="pb-16 pt-10 sm:pb-20 sm:pt-14">
      <Container>
        <HeadlineEdge />
        <div className="grid gap-x-12 gap-y-8 lg:grid-cols-12 lg:items-end">
          <h1 id="hero-title" className="hero-words text-display lg:col-span-7">
            {SITE.headline}
          </h1>

          <div className="lg:col-span-5 lg:pb-6">
            <p className="text-lede">
              Two agents on one branch never produce a git conflict. The second writer wins, and the first one&rsquo;s
              work is gone without an error anywhere.
            </p>
            <p className="mt-4 text-soft">
              agent-lock gives every agent one command to run first, and one reply that says who is already working
              there, since when, and on what.
            </p>

            <Panel surface="well" className="mt-7 flex items-center justify-between gap-4 py-2.5 pl-4 pr-2.5 font-mono text-note">
              <span>
                <span className="select-none text-soft">$ </span>
                {INSTALL}
              </span>
              <CopyButton text={INSTALL} label="install command" />
            </Panel>

            <p className="mt-5 flex flex-wrap gap-x-7 gap-y-2">
              <TextLink prominent href={SITE.docs}>
                Read the documentation
              </TextLink>
              <TextLink prominent href={SITE.github}>
                Browse the source
              </TextLink>
            </p>
          </div>
        </div>

        <div className="mt-10 sm:mt-12">
          <ClaimMap />
          <p className="mt-4 max-w-measure text-note text-soft">
            This is alock&rsquo;s overlap and family rules running in your browser. Click any file or folder to claim it,
            and click a claim of your own to release it. Switch to the frontend agent to see what a child of the dispatcher may
            take that a stranger may not.
          </p>
        </div>
      </Container>
    </section>
  );
}
