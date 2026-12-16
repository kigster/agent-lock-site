import { CodeBlock, Transcript } from "@/components/code";
import { Section } from "@/components/layout/section";
import { SectionLink } from "@/components/layout/section-link";
import { C, TextLink } from "@/components/ui";
import { SITE } from "@/lib/site";

const GEM = `$ gem install agent-lock
$ hash -r
$ alock version     # alock must be on PATH`;

const SKILL = `$ alock skills install                # into ~/.agents/skills, read by most agents
$ alock skills install --for claude   # into ~/.claude/skills`;

const RULE = `Several agents may work in this checkout at once. Before creating or editing
files, load the agent-lock skill and claim the narrowest scope that covers your
writes:

    alock acquire <scope> "<what you are doing>"

If it refuses, work somewhere else. A sub-agent prefixes every call with its
own name: AGENT_ID=<sub-agent-name> alock acquire ...

A lock expires four hours after your last touch: on longer work in one
scope, run \`alock renew\` now and then. Release with \`alock release-all\`
when you are done.`;

function Step({ number, title, children }: { number: number; title: string; children: React.ReactNode }) {
  return (
    <li className="grid gap-x-8 gap-y-4 border-t border-hairline py-8 lg:grid-cols-12">
      <div className="flex items-baseline gap-4 lg:col-span-4">
        <span className="font-condensed text-numeral font-semibold leading-none text-brand">{number}</span>
        <h3 className="text-title">{title}</h3>
      </div>
      <div className="lg:col-span-8">{children}</div>
    </li>
  );
}

export function Install() {
  return (
    <Section
      id="install"
      title="Teach your agents in three steps"
      lede={
        <p>
          Advisory locks work because everybody checks. So the rule has to reach the agents, in the instructions they
          load, and not live only in a README.
        </p>
      }
    >
      <ol>
        <Step number={1} title="Install the gem">
          <Transcript session={GEM} title="Ruby 4.0 or newer" />
        </Step>
        <Step number={2} title="Install the skill">
          <Transcript session={SKILL} title="The gem ships a skill for agents" />
          <p className="mt-4 text-note text-soft">
            The file it copies is <TextLink href={SITE.skill}>SKILL.md</TextLink>. <C>install</C> refuses to replace a
            copy that differs unless you pass <C>--overwrite</C>, and never touches a symlink, since a symlink belongs
            to some other installer.
          </p>
          <p className="mt-3 text-note text-soft">
            Upgrading from 4.x? The skill changed with 5.0, and a copy installed before teaches the old rules, with no
            time limit and no <C>renew</C>. Replace it with <C>alock skills install --overwrite</C>. The rest of the
            upgrade is in{" "}
            <SectionLink href="/whats-new" className="text-link">
              what&rsquo;s new in 5.0
            </SectionLink>
            .
          </p>
        </Step>
        <Step number={3} title="Write the rule down">
          <CodeBlock code={RULE} language="markdown" title="In CLAUDE.md or AGENTS.md" />
        </Step>
      </ol>

      <div className="mt-6 grid gap-x-12 gap-y-6 border-t border-hairline pt-10 lg:grid-cols-12">
        <p className="text-lede lg:col-span-7">
          Prefer a worktree when the work can have a checkout of its own. A git worktree per agent removes the sharing
          altogether, which is better than coordinating it. agent-lock is for the trees that have to be shared.
        </p>
        <p className="flex flex-wrap content-start gap-x-7 gap-y-2 lg:col-span-5 lg:justify-end">
          <TextLink prominent href={SITE.docs}>
            Read the documentation
          </TextLink>
          <TextLink prominent href={SITE.rubygems}>
            agent-lock on RubyGems
          </TextLink>
        </p>
      </div>
    </Section>
  );
}
