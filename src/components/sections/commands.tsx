import { C, Section } from "@/components/layout/section";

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
      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] text-left text-[0.9375rem]">
          <thead className="text-soft">
            <tr className="border-b border-hairline">
              <th scope="col" className="py-2.5 pr-6 font-normal">
                Command
              </th>
              <th scope="col" className="py-2.5 pr-6 font-normal">
                Does
              </th>
              <th scope="col" className="py-2.5 font-normal">
                Exits 1 when
              </th>
            </tr>
          </thead>
          <tbody>
            {COMMANDS.map((row) => (
              <tr key={row.command} className="border-b border-hairline align-top">
                <th scope="row" className="whitespace-nowrap py-2.5 pr-6 font-mono text-[0.875rem] font-normal">
                  {row.command}
                </th>
                <td className="py-2.5 pr-6">{row.does}</td>
                <td className="py-2.5 text-soft">{row.exits}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}
