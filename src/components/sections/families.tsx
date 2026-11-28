import { Transcript } from "@/components/code";
import { C, Section } from "@/components/layout/section";

const FAN_OUT = `# the orchestrator claims the area it hands out, running alock bare
$ alock acquire "src/**" "fanning out the billing work"
ACQUIRED src/**  (holder: claude-1f4c8a02)

# each sub-agent names itself, on every call
$ AGENT_ID=billing-a alock acquire "src/billing/**" "tax rounding"
ACQUIRED src/billing/**  (holder: billing-a)
$ AGENT_ID=billing-b alock acquire src/billing/tax.rb
REFUSED, do not write here
HELD  src/billing/**  by billing-a  since 2026-09-09T21:04:11Z
      intent: tax rounding

# release-all gives back A's own locks, never the orchestrator's
$ AGENT_ID=billing-a alock release-all
RELEASED src/billing/**`;

const RELATIONSHIPS = [
  { who: "Yourself", claim: "Yes, it is already yours", release: "Yes" },
  { who: "Your parent session", claim: "Yes, inside its claim, recorded as yours", release: "No" },
  { who: "A sub-agent you spawned", claim: "No, you handed that scope out", release: "Yes, cleanup takes them with it" },
  { who: "A sibling sub-agent", claim: "No", release: "No" },
] as const;

const SILENT_FAILURES = [
  {
    rule: "The name goes on every call.",
    why: "Sub-agents run inside the parent's process, and each command is a fresh shell, so an exported AGENT_ID from an earlier call is gone.",
  },
  {
    rule: "Run alock in the checkout being written.",
    why: "Use cd or --dir. A lock taken in another repository protects nothing here.",
  },
  {
    rule: "Sub-agents claim even inside the orchestrator's lock.",
    why: "The orchestrator's lock keeps other sessions out. Only a sub-agent's own claim keeps its siblings out.",
  },
] as const;

export function Families() {
  return (
    <Section
      id="families"
      title="Sub-agents are a family, not one holder"
      lede={
        <p>
          Claude Code runs sub-agents inside the parent&rsquo;s own process. Left alone, every one of them would sign
          its locks as the parent, and none would ever block another. So a sub-agent names itself with <C>AGENT_ID</C>,
          and agent-lock keeps two questions apart: who owns a lock, and whom it blocks.
        </p>
      }
    >
      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-12">
        <Transcript session={FAN_OUT} title="One orchestrator, two sub-agents" className="lg:col-span-7" />

        <table className="self-start text-left text-[0.9375rem] lg:col-span-5">
          <caption className="pb-3 text-left text-soft">Whose lock is it, to the one asking?</caption>
          <thead className="text-soft">
            <tr className="border-y border-hairline">
              <th scope="col" className="py-2.5 pr-4 font-normal">
                Held by
              </th>
              <th scope="col" className="py-2.5 pr-4 font-normal">
                May you claim inside it
              </th>
              <th scope="col" className="py-2.5 font-normal">
                Can you release it
              </th>
            </tr>
          </thead>
          <tbody>
            {RELATIONSHIPS.map((row) => (
              <tr key={row.who} className="border-b border-hairline align-top">
                <th scope="row" className="py-2.5 pr-4 font-semibold">
                  {row.who}
                </th>
                <td className="py-2.5 pr-4 text-soft">{row.claim}</td>
                <td className="py-2.5 text-soft">{row.release}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="mt-16 text-[1.75rem]">Three rules that fail silently when skipped</h3>
      <ul className="mt-6 grid gap-x-10 gap-y-6 md:grid-cols-3">
        {SILENT_FAILURES.map((failure) => (
          <li key={failure.rule} className="border-t-2 border-paint pt-4">
            <p className="font-semibold">{failure.rule}</p>
            <p className="mt-2 text-[0.9375rem] text-soft">{failure.why}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
