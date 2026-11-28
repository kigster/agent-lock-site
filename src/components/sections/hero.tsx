import { ClaimMap } from "@/components/claim-map";
import { CopyButton } from "@/components/copy-button";
import { SITE } from "@/lib/site";

const INSTALL = "gem install agent-lock";

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="pb-16 pt-10 sm:pb-20 sm:pt-14">
      <div className="mx-auto max-w-[76rem] px-5 sm:px-8">
        <div className="grid gap-x-12 gap-y-8 lg:grid-cols-12 lg:items-end">
          <h1
            id="hero-title"
            className="text-[clamp(4.25rem,13vw,8.5rem)] leading-[0.86] tracking-[-0.012em] lg:col-span-7"
          >
            Claim before you write.
          </h1>

          <div className="lg:col-span-5 lg:pb-6">
            <p className="text-[1.1875rem] leading-[1.55]">
              Two agents on one branch never produce a git conflict. The second writer wins, and the first one&rsquo;s
              work is gone without an error anywhere.
            </p>
            <p className="mt-4 text-soft">
              agent-lock gives every agent one command to run first, and one reply that says who is already working
              there, since when, and on what.
            </p>

            <div className="asphalt mt-7 flex items-center justify-between gap-4 rounded-lg border border-hairline bg-well py-2.5 pl-4 pr-2.5 font-mono text-[0.9375rem] text-ink">
              <span>
                <span className="select-none text-soft">$ </span>
                {INSTALL}
              </span>
              <CopyButton text={INSTALL} label="install command" />
            </div>

            <p className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-[0.9375rem]">
              <a href={SITE.readme} className="text-link">
                Read the documentation
              </a>
              <a href={SITE.github} className="text-link">
                Browse the source
              </a>
            </p>
          </div>
        </div>

        <div className="mt-10 sm:mt-12">
          <ClaimMap />
          <p className="mt-4 max-w-[46rem] text-[0.9375rem] text-soft">
            This is alock&rsquo;s overlap and family rules running in your browser. Click any file or folder to claim it,
            and click a claim of your own to release it. Switch to rey-frontend to see what a child of the dispatcher may
            take that a stranger may not.
          </p>
        </div>
      </div>
    </section>
  );
}
