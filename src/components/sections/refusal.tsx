import { Transcript } from "@/components/code";
import { Section } from "@/components/layout/section";
import { C, DataTable } from "@/components/ui";

const SESSION = `# backend claims a corner of the tree, and notes where it got to
$ alock acquire "lib/billing/**" "rewriting the invoices"
ACQUIRED lib/billing/**  (holder: backend)
$ alock note "lib/billing/**" "totals done, specs red"
NOTED lib/billing/**

# another session asks before it writes
$ alock acquire lib/billing/tax.rb
REFUSED, do not write here
HELD  lib/billing/**  by backend  since 2026-09-09T21:04:11Z
      intent: rewriting the invoices

## Progress
- 2026-09-09T21:14:02Z totals done, specs red`;

const EXIT_CODES = [
  { code: "0", meaning: "Write inside the scope.", detail: "The claim is yours, or it already was." },
  {
    code: "1",
    meaning: "Do not write there.",
    detail: "Somebody else holds it. Work elsewhere, or tell a human who it is.",
  },
  {
    code: "2",
    meaning: "The command could not run.",
    detail: "An empty scope, a path outside the tree, a --dir that does not exist, a time limit under a minute, or a store it cannot reach.",
  },
] as const;

const SCOPES = [
  { scope: "**", means: "The whole tree" },
  { scope: "workflow/**", means: "Everything under workflow" },
  { scope: "workflow", means: "The same thing: a directory means everything in it" },
  { scope: "lib/cli.rb", means: "One file" },
  { scope: "README.md", means: "The same claim as readme.md: case is folded on every filesystem" },
] as const;

/** "Many machines": what a refusal says, what each exit code means, and how scopes match. */
export function Refusal() {
  return (
    <Section
      id="many-machines"
      title="On every machine, a refusal says who, since when, and why"
      lede={
        <p>
          Wherever its checkout lives, an agent runs <C>alock acquire</C> before it writes. If somebody on any machine
          is already working there, the reply names them, what they are doing and the notes they left, so the agent
          can decide whether to wait or to work somewhere else.
        </p>
      }
    >
      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-12">
        <Transcript session={SESSION} title="Two sessions, one repository" className="lg:col-span-7" />

        <dl className="grid content-start gap-7 lg:col-span-5">
          {EXIT_CODES.map((exit) => (
            <div key={exit.code} className="grid grid-cols-[4.5rem_1fr] items-baseline gap-x-4">
              <dt className="font-mono text-note text-soft">exit {exit.code}</dt>
              <dd>
                <span className="font-semibold">{exit.meaning}</span> <span className="text-soft">{exit.detail}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-16 grid gap-x-12 gap-y-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h3 className="text-title">Scopes are globs</h3>
          <p className="mt-4 text-soft">
            Two scopes conflict when the fixed part of one contains the other, so <C>workflow/**</C> conflicts with{" "}
            <C>workflow/lib/cli.rb</C> and not with <C>docs/**</C>. The rule refuses more often than it strictly must:
            guessing whether two globs can ever match the same path costs somebody lost work when the guess is wrong.
          </p>
        </div>
        <DataTable
          className="self-start lg:col-span-7"
          columns={[
            { key: "scope", header: "Scope", mono: true },
            { key: "means", header: "Means" },
          ]}
          rows={SCOPES}
        />
      </div>
    </Section>
  );
}
