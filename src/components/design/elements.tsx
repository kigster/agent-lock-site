import type { ReactNode } from "react";
import { CodeBlock, Transcript } from "@/components/code";
import { Section } from "@/components/layout/section";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button, C, CopyButton, DataTable, Panel, RuledList, TextLink } from "@/components/ui";
import { SITE } from "@/lib/site";

const EXIT_CODES = [
  { code: "exit 0", meaning: "Write inside the scope", detail: "The claim is yours, or it already was" },
  { code: "exit 1", meaning: "Do not write there", detail: "Somebody else holds it" },
  { code: "exit 2", meaning: "The command could not run", detail: "An empty scope, or a store it cannot reach" },
] as const;

const TAKEAWAYS = [
  { term: "The store", detail: "Both sides name the same Redis." },
  { term: "The tree", detail: "Both sides name the checkout being written." },
  { term: "The family", detail: "The agent knows who its parent is." },
] as const;

const SESSION = `# a comment explains the next command
$ alock acquire "lib/billing/**" "rewriting the invoices"
ACQUIRED lib/billing/**  (holder: backend)
$ alock acquire lib/billing/tax.rb
REFUSED, do not write here
HELD  lib/billing/**  by backend  since 2026-09-09T21:04:11Z
      intent: rewriting the invoices`;

const RUBY = `locker = Agent::Lock.local
locker.acquire "lib/billing/**", "invoice rewrite", agent_id: "backend"`;

function Element({
  name,
  source,
  use,
  avoid,
  children,
}: {
  name: string;
  source: string;
  use: string;
  avoid: string;
  children: ReactNode;
}) {
  return (
    <article className="grid gap-x-12 gap-y-6 border-t border-hairline py-10 lg:grid-cols-12" data-element={name}>
      <div className="lg:col-span-4">
        <h3 className="text-title">{name}</h3>
        <p className="mt-2 font-mono text-code text-soft">{source}</p>
        <dl className="mt-5 grid gap-3 text-note">
          <div>
            <dt className="inline font-semibold">Use it</dt> <dd className="inline text-soft">{use}</dd>
          </div>
          <div>
            <dt className="inline font-semibold">Not</dt> <dd className="inline text-soft">{avoid}</dd>
          </div>
        </dl>
      </div>
      <div className="lg:col-span-8">{children}</div>
    </article>
  );
}

export async function Elements() {
  return (
    <Section
      id="elements"
      title="Elements"
      lede={
        <p>
          Everything a section is built from. Each one is a component in <C>src/components/ui</C> or{" "}
          <C>src/components/code</C>, imported through that directory&rsquo;s <C>index.ts</C>, and drawn below exactly
          as the site draws it.
        </p>
      }
    >
      <Element
        name="Button"
        source="ui/button.tsx"
        use="for an action on the page, or a link out that should look like a control. Given an href it renders a link."
        avoid="for a link inside a sentence, and never filled: the site has no primary button to compete with the demo."
      >
        <div className="flex flex-wrap items-center gap-4">
          <Button>Reset the demo</Button>
          <Button href={SITE.github}>GitHub</Button>
          <Button size="sm" mono href={SITE.rubygems}>
            v4.0.0
          </Button>
          <CopyButton text="gem install agent-lock" label="install command" />
          <ThemeToggle />
        </div>
        <p className="mt-5 text-note text-soft">
          Sizes are <C>md</C>, <C>sm</C> and <C>icon</C>. Hover brightens the border and the label. Focus shows the
          ring every focusable thing has. An icon button needs an <C>aria-label</C>. The copy button turns green and
          says Copied for a moment, in a live region.
        </p>
      </Element>

      <Element
        name="Link and inline code"
        source="ui/prose.tsx"
        use="inside running text: TextLink for somewhere to go, C for anything a reader could type. A prominent link stands by itself as the next thing to do."
        avoid="for navigation, which is plain text that brightens on hover."
      >
        <p className="max-w-measure">
          An agent runs <C>alock acquire</C> before it writes, and{" "}
          <TextLink href={SITE.docs}>the documentation</TextLink> says what each reply means. Hovering a link
          brightens it and lights a halo around it.
        </p>
        <p className="mt-5 flex flex-wrap gap-x-7 gap-y-2">
          <TextLink prominent href={SITE.docs}>
            Read the documentation
          </TextLink>
          <TextLink prominent href={SITE.github}>
            Browse the source
          </TextLink>
        </p>
      </Element>

      <Element
        name="Panel"
        source="ui/panel.tsx"
        use="for a bordered box: well for code and terminals, plate for a raised surface, outline for the one thing a diagram is about."
        avoid="around prose. Sections are separated by rules and space, not boxes."
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <Panel surface="well" className="p-4 font-mono text-code">
            well, dark in both themes
          </Panel>
          <Panel surface="plate" className="p-4 font-mono text-code">
            plate
          </Panel>
          <Panel surface="outline" className="p-4 font-mono text-code">
            outline
          </Panel>
        </div>
      </Element>

      <Element
        name="Data table"
        source="ui/data-table.tsx"
        use="for facts with the same shape. The first column is the row header. A wide table takes scroll, and scrolls by itself."
        avoid="for layout, or for two or three items a sentence could hold."
      >
        <DataTable
          caption="What an exit code means"
          columns={[
            { key: "code", header: "Code", mono: true },
            { key: "meaning", header: "Means", tone: "ink" },
            { key: "detail", header: "When" },
          ]}
          rows={EXIT_CODES}
        />
      </Element>

      <Element
        name="Ruled list"
        source="ui/ruled-list.tsx"
        use="for the two or three things a section most needs a reader to leave with."
        avoid="for more than three, which is a table."
      >
        <RuledList items={TAKEAWAYS} />
      </Element>

      <Element
        name="Transcript"
        source="code/transcript.tsx"
        use="for a terminal session. Each line is coloured by what alock meant: granted, refused, held, or a comment."
        avoid="to show source code, and never with output alock would not print."
      >
        <Transcript session={SESSION} title="Every kind of line" />
      </Element>

      <Element
        name="Code block"
        source="code/code-block.tsx"
        use="for Ruby, YAML or Markdown. Highlighted on the server, so no highlighter reaches the browser."
        avoid="for a line wider than 70 characters: wrap the sample, do not make a phone scroll it."
      >
        <CodeBlock code={RUBY} language="ruby" title="A code block" />
      </Element>
    </Section>
  );
}
