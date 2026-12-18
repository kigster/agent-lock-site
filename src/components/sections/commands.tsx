import { CodeFrame } from "@/components/code";
import { Section } from "@/components/layout/section";
import { C, DataTable } from "@/components/ui";

const COMMANDS = [
  { command: "acquire <scope> [intent]", does: "Claim a path, directory or glob before writing there; --ttl sets its time limit", exits: "held, interrupted, or exactly your parent's scope" },
  { command: "release <scope>", does: "Give a lock back, thawing any files it froze; --branch picks one of yours when several branches hold it", exits: "somebody else holds it, or several branches hold yours" },
  { command: "check <scope>", does: "Say who holds a path", exits: "another agent holds it" },
  { command: "note <scope> <text>", does: "Append a timestamped progress note to your lock, which also starts its clock over", exits: "you do not hold it" },
  { command: "renew [scope]", does: "Start the clock over on one of your locks, or on all of them", exits: "it is not yours, it is interrupted work, or nothing is locked there; with no scope, you hold none in this store" },
  { command: "resume <scope>", does: "Take back work a crash or reboot interrupted", exits: "there is nothing to resume, or it was re-claimed" },
  { command: "break <scope>", does: "Take a lock from its holder, even a live one; --branch picks one when several branches hold it", exits: "nothing is locked there, or several branches hold it" },
  { command: "list", does: "Every lock in this repository, live and interrupted", exits: "never" },
  { command: "mine", does: "Locks held by this session and its sub-agents", exits: "never" },
  { command: "release-all", does: "Release all of those: on Redis in every repository and every key format, on the file store in this one; -n previews", exits: "never" },
  { command: "whoami", does: "The id your locks would carry, its parent, and where each came from", exits: "never" },
  { command: "show repos", does: "Redis: repositories, lock counts, and the memory used. Reads the Redis -u or AGENT_LOCK_REDIS_URL names, else the one this checkout's locks are in; outside a checkout, or in one where no lock was ever taken, REDIS_URL or the local Redis", exits: "never (exit 2 when Redis does not answer, or when this checkout's locks are in the file store and no Redis is named)" },
  { command: "show repo [owner/name]", does: "Redis: that repository's locks, and how to break one, from the same Redis as show repos", exits: "never (exit 2 as for show repos)" },
  { command: "switch-backend <store>", does: "Bind this checkout to redis or filesystem", exits: "the old store still holds this checkout's locks" },
  { command: "skills install", does: "Copy the bundled skill into a skills directory", exits: "a different copy, or a symlink, is there" },
  { command: "completion bash|zsh", does: "Print a shell completion script", exits: "any other shell" },
] as const;

// Rows from a real `alock show repos` (5.0.1) on a Redis shared with a 4.x
// host. Drawn as a table: the CLI's box drawing is wider than a letter in this
// face, so a pasted table falls apart.
const SHOW_REPOS = [
  ["alock-v5-acme/shop", "2", "1.4 KB"],
  ["alock-v4-acme/shop", "1", "800 B"],
] as const;

export function Commands() {
  return (
    <Section
      id="commands"
      title="Every command"
      lede={
        <p>
          <C>alock --help</C> lists them, and <C>alock &lt;command&gt; --help</C> shows each one&rsquo;s arguments, flags
          and examples. <C>check</C>, <C>list</C>, <C>mine</C> and <C>whoami</C> take <C>--json</C>, where a
          lock carries its <C>ttl</C> and <C>expires_at</C>. Any command exits 2 when it cannot run at all.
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
      <p className="mt-10">
        <C>show repos</C> tables every repository in one Redis. <C>show repo owner/name</C> tables that
        repository&rsquo;s locks, and the <C>break</C> command that drops each one. Both read the Redis <C>-u</C> or{" "}
        <C>AGENT_LOCK_REDIS_URL</C> names, else the one this checkout&rsquo;s locks are in; outside a checkout, or in
        one where no lock was ever taken, <C>REDIS_URL</C> or the local Redis. In a checkout bound to the file store,
        with no Redis named, they point you at <C>alock list</C> instead. <C>switch-backend redis</C> or{" "}
        <C>filesystem</C> moves a checkout onto the other store. It refuses while the old store still holds this
        checkout&rsquo;s locks, and <C>--discard-locks</C> deletes them instead.
      </p>
      <p className="mt-4">
        The key label names the major version. In the table below, the <C>alock-v4-</C> row is a lock a 4.x host wrote:
        5.0 does not read it, and it blocks nobody. <C>release-all</C>, run by the session that took it, still gives it
        back, as it does a key under the older <C>agent-lock:</C> prefix, which <C>show repos</C> counts on STDERR.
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

        </div>
      </CodeFrame>
    </Section>
  );
}
