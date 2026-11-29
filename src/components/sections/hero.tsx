import { ClaimMap } from "@/components/claim-map";
import { TypedHeadline } from "@/components/headline";
import { Container, CopyButton, Panel, TextLink } from "@/components/ui";
import { SITE } from "@/lib/site";

const INSTALL = "gem install agent-lock";

export function Hero() {
  return (
    <section id="top" tabIndex={-1} aria-labelledby="hero-title" className="pb-16 pt-10 sm:pb-20 sm:pt-14">
      <Container>
        <div className="grid gap-x-12 gap-y-8 min-[1150px]:grid-cols-12 min-[1150px]:items-end">
          <h1 id="hero-title" className="hero-words text-display min-[1150px]:col-span-7 uppercase">
            <TypedHeadline lines={SITE.headlineLines} />
          </h1>

          <div className="min-[1150px]:col-span-5 min-[1150px]:pb-6">
            <p className="text-lede">
              Normally, two agents working on the same branch will never produce a git conflict. The second writer would simply win, and the first one&rsquo;s
              work is <em>gone</em> without an error anywhere.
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
                API Reference
              </TextLink>
              <TextLink prominent href={SITE.github}>
                Github Source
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
