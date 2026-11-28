import { CodeFrame } from "@/components/code";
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
  { command: "switch-backend <store>", does: "Bind this checkout to redis or filesystem", exits: "the old store still holds this checkout's locks" },
  { command: "skills install", does: "Copy the bundled skill into a skills directory", exits: "a different copy, or a symlink, is there" },
  { command: "completion bash|zsh", does: "Print a shell completion script", exits: "any other shell" },
] as const;

// Rows from a real `alock show repos`. Drawn as a table: the CLI's box
// drawing is wider than a letter in this face, so a pasted table falls apart.
const SHOW_REPOS = [
  ["alock-v4-/Users/kig/github/kigster", "1", "459 B"],
  ["alock-v4-kigster/agent-lock", "1", "608 B"],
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
          { key: "command", header: "Command", command: true, nowrap: true },
          { key: "does", header: "Does", tone: "ink" },
          { key: "exits", header: "Exits 1 when" },
        ]}
        rows={COMMANDS}
      />
      <p className="mt-10 max-w-measure">
        <C>show repos</C> tables every repository in one Redis. <C>show repo owner/name</C> tables that
        repository&rsquo;s locks, and the <C>break</C> command that drops each one. <C>switch-backend redis</C> or{" "}
        <C>filesystem</C> moves a checkout onto the other store. It refuses while the old store still holds this
        checkout&rsquo;s locks, and <C>--discard-locks</C> deletes them instead.
      </p>
      <CodeFrame title="alock show repos" copy="alock show repos" className="mt-6">
        <div className="overflow-x-auto px-5 py-4 font-mono text-code leading-[1.7]">
          <p>
            <span className="select-none text-soft">$ </span>alock show repos
          </p>
          <table className="mt-3 border-collapse">
            <thead>
              <tr className="text-soft">
                <th className="border border-soft px-3 py-1 text-left">Namespace</th>
                <th className="border border-soft px-3 py-1 text-left">Locks</th>
                <th className="border border-soft px-3 py-1 text-left">Memory</th>
              </tr>
            </thead>
            <tbody>
              {SHOW_REPOS.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell) => (
                    <td key={cell} className="border border-soft px-3 py-1">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 max-w-measure text-soft">
            181 keys under the old `agent-lock:` prefix are not read by this version and block nobody. Delete them once
            their holders are done.
          </p>
        </div>
      </CodeFrame>
    </Section>
  );
}
