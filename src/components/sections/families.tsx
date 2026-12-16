import { Transcript } from "@/components/code";
import { Section } from "@/components/layout/section";
import { C, DataTable, RuledList } from "@/components/ui";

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
github.com/acme/shop (file store)
  RELEASED src/billing/**  branch main on turing-laptop
Released 1 lock(s).`;

const RELATIONSHIPS = [
  { who: "Yourself", claim: "Yes, it is already yours", release: "Yes" },
  { who: "Your parent session", claim: "Yes, inside its claim, recorded as yours", release: "No" },
  { who: "A sub-agent you spawned", claim: "No, you handed that scope out", release: "Yes, cleanup takes them with it" },
  { who: "A sibling sub-agent", claim: "No", release: "No" },
] as const;

const SILENT_FAILURES = [
  {
    term: "The name goes on every call.",
    detail: "Sub-agents run inside the parent's process, and each command is a fresh shell, so an exported AGENT_ID from an earlier call is gone.",
  },
  {
    term: "Run alock in the checkout being written.",
    detail: "Use cd or --dir. A lock taken in another repository protects nothing here.",
  },
  {
    term: "Sub-agents claim even inside the orchestrator's lock.",
    detail: "The orchestrator's lock keeps other sessions out. Only a sub-agent's own claim keeps its siblings out.",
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

        <DataTable
          className="self-start lg:col-span-5"
          caption="Whose lock is it, to the one asking?"
          columns={[
            { key: "who", header: "Held by", strong: true },
            { key: "claim", header: "May you claim inside it" },
            { key: "release", header: "Can you release it" },
          ]}
          rows={RELATIONSHIPS}
        />
      </div>

      <h3 className="mt-16 text-title">Three rules that fail silently when skipped</h3>
      <RuledList items={SILENT_FAILURES} className="mt-6" />
    </Section>
  );
}
