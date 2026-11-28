import { Section } from "@/components/layout/section";
import { C, DataTable } from "@/components/ui";

const COMMANDS = [
  { command: "acquire <scope> [intent]", does: "Claim a path, directory or glob before writing there", exits: "held, interrupted, or exactly your parent's scope" },
  { command: "release <scope>", does: "Give a lock back, thawing any files it froze", exits: "somebody else holds it" },
  { command: "check <scope>", does: "Say who holds a path", exits: "another agent holds it" },
  { command: "note <scope> <text>", does: "Append a timestamped progress note to your lock", exits: "you do not hold it" },
  { command: "resume <scope>", does: "Take back work a crash or reboot interrupted", exits: "there is nothing to resume" },
  { command: "break <scope>", does: "Take a lock from its holder, even a live one", exits: "nothing is locked there" },
  { command: "list", does: "Every lock in this repository, live and interrupted", exits: "never" },
  { command: "mine", does: "Locks held by this session and its sub-agents", exits: "never" },
  { command: "release-all", does: "Release all of those", exits: "never" },
  { command: "whoami", does: "The id your locks would carry, its parent, and where each came from", exits: "never" },
  { command: "show repos", does: "Redis: repositories, lock counts, and the memory used", exits: "never" },
  { command: "show repo <owner/name>", does: "Redis: that repository's locks, and how to break one", exits: "never" },
  { command: "skills install", does: "Copy the bundled skill into a skills directory", exits: "a different copy, or a symlink, is there" },
  { command: "completion bash|zsh", does: "Print a shell completion script", exits: "any other shell" },
] as const;

export function Commands() {
  return (
    <Section
      id="commands"
      title="Every command"
      lede={
        <p>
          <C>alock --help</C> lists them, and <C>alock &lt;command&gt; --help</C> shows each one&rsquo;s arguments, flags
          and examples. <C>check</C>, <C>list</C>, <C>mine</C> and <C>whoami</C> take <C>--json</C>.
        </p>
      }
    >
      <DataTable
        scroll
        columns={[
          { key: "command", header: "Command", mono: true, nowrap: true },
          { key: "does", header: "Does", tone: "ink" },
          { key: "exits", header: "Exits 1 when" },
        ]}
        rows={COMMANDS}
      />
    </Section>
  );
}
