import { Section } from "@/components/layout/section";
import { C, DataTable, Panel } from "@/components/ui";

const MACHINES = [
  {
    name: "A laptop",
    path: "/Users/turing/shop",
    command: 'alock acquire "lib/billing/**"',
    reply: "ACQUIRED lib/billing/**",
    granted: true,
  },
  {
    name: "A build box",
    path: "/home/hopper/shop",
    command: "alock acquire lib/billing/tax.rb",
    reply: "REFUSED, do not write here",
    granted: false,
  },
] as const;

const COLLISIONS = [
  { checkouts: "Same branch, any machine, any path", collide: "Yes, on overlapping scopes. Different files are fine" },
  { checkouts: "Different branches, such as two worktrees", collide: "No. Separate branches are what a worktree is for" },
  { checkouts: "One checkout that switched branch after claiming", collide: "Yes. The files on disk did not change hands" },
  { checkouts: "A detached HEAD", collide: "Only within that checkout, since it has no branch to share" },
] as const;

const LIMITS = [
  {
    limit: "It is advisory.",
    detail: "A lock protects a file only from agents that check. On macOS, --enforce freezes files on the local machine for the few that must not move at all.",
  },
  {
    limit: "Every host has to reach the same Redis.",
    detail: "Name it with AGENT_LOCK_REDIS_URL or --redis-url, which have no fallback and exit 2 when that Redis does not answer.",
  },
  {
    limit: "It is one Redis, not a quorum.",
    detail: "A failover to a replica that missed the latest writes can lose recent claims. This is not Redlock, and it guards nothing stronger than agents editing files.",
  },
  {
    limit: "The mutex lease is not renewed.",
    detail: "A critical section that outlives its 10 second lease fails with an error, so a slow claim costs a retry and never a double grant.",
  },
] as const;

function Machine({ machine }: { machine: (typeof MACHINES)[number] }) {
  return (
    <Panel surface="well" className="p-5">
      <p className="font-sans text-note font-semibold">{machine.name}</p>
      <p className="mt-1 font-mono text-code text-soft">{machine.path} on main</p>
      <pre className="mt-4 overflow-x-auto text-code leading-[1.7]">
        <span className="select-none text-soft">$ </span>
        {machine.command}
        {"\n"}
        <span className={machine.granted ? "line-granted" : "line-refused"}>{machine.reply}</span>
      </pre>
    </Panel>
  );
}

// Two clones at two paths, one store between them.
function MachinesDiagram() {
  return (
    <div
      className="grid items-center gap-y-4 md:grid-cols-[1fr_3rem_auto_3rem_1fr]"
      role="img"
      aria-label="A laptop and a build box, each with its own clone of acme/shop on main, share one Redis. The laptop's claim on lib/billing is refused on the build box."
    >
      <Machine machine={MACHINES[0]} />
      <span className="hidden border-t-2 border-dashed border-soft md:block" />
      <Panel surface="outline" className="px-5 py-4 text-center">
        <p className="font-semibold">One Redis</p>
        <p className="mt-1 font-mono text-code text-soft">[alock-v4-acme/shop]</p>
      </Panel>
      <span className="hidden border-t-2 border-dashed border-soft md:block" />
      <Machine machine={MACHINES[1]} />
    </div>
  );
}

export function Machines() {
  return (
    <Section
      id="machines"
      title="One repository, many machines"
      lede={
        <p>
          A lock is about a repository and the files in it, not about where a checkout sits on disk. Point every machine
          at one Redis with <C>REDIS_URL</C>, and each clone reads the same locks, wherever it lives. With no Redis, the
          file store needs nothing installed.
        </p>
      }
    >
      <MachinesDiagram />

      <div className="mt-16 grid gap-x-12 gap-y-12 lg:grid-cols-2">
        <DataTable
          className="self-start"
          caption="Which checkouts collide"
          captionAs="title"
          columns={[
            { key: "checkouts", header: "Two checkouts of one repository" },
            { key: "collide", header: "Do their locks collide?" },
          ]}
          rows={COLLISIONS}
        />

        <div>
          <h3 className="text-title">Where the guarantees stop</h3>
          <ul className="mt-5 grid gap-4 text-note">
            {LIMITS.map((item) => (
              <li key={item.limit}>
                <span className="font-semibold">{item.limit}</span> <span className="text-soft">{item.detail}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
