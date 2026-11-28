import { CodeBlock } from "@/components/code";
import { C, Section } from "@/components/layout/section";
import { SITE } from "@/lib/site";

const DISPATCHER = `require "agent/lock"

url   = "redis://locks.internal:6379/0"
locks = Agent::Lock.distributed(redis_url: url)
me    = { agent_id: "dispatcher", parent_id: false }

# Claim what a plan may touch, in the checkout its agent writes in.
locks.acquire("lib/billing/**", "plan 003.00: build",
              dir: worktree, **me)

# Start the agent, with the store and the family in its environment.
env = {
  "AGENT_LOCK_REDIS_URL" => url,
  "AGENT_PARENT_ID"      => "dispatcher",
  "AGENT_ID"             => "luke-backend",
}
pid = Process.spawn(env, "claude", "-p", prompt, chdir: worktree)
Process.wait(pid)

# Release the dispatcher's locks, and what its agents left behind.
locks.release_all(dir: worktree, **me)`;

const MUST_MATCH = [
  {
    what: "The store",
    how: "The dispatcher names one Redis, and passes it to each agent as AGENT_LOCK_REDIS_URL.",
    otherwise: "Two stores that never see each other's locks.",
  },
  {
    what: "The tree",
    how: "The dispatcher passes dir: on every call: the checkout the agent writes in.",
    otherwise: "A claim made from another worktree guards nothing here.",
  },
  {
    what: "The family",
    how: "The dispatcher signs with parent_id: false, and gives each agent AGENT_PARENT_ID.",
    otherwise: "The agent is a stranger, refused everywhere inside the dispatcher's claim.",
  },
] as const;

const AGENTS = [
  { name: "luke-backend", claim: "alock acquire lib/billing/tax.rb" },
  { name: "rey-frontend", claim: 'alock acquire "app/views/**"' },
] as const;

function Node({ title, detail, holder }: { title: string; detail: string; holder: string }) {
  return (
    <div className="rounded-lg border border-hairline bg-plate p-4" style={{ borderLeft: `5px solid var(--holder-${holder})` }}>
      <p className="font-mono text-[0.9375rem] font-semibold">{title}</p>
      <p className="mt-1 font-mono text-[0.8125rem] text-soft">{detail}</p>
    </div>
  );
}

// The dispatcher locks in Ruby, its agents lock with alock, and both write to
// one store. Each box carries the paint colour its holder has in the hero demo.
function DispatcherDiagram() {
  return (
    <div
      className="grid gap-4"
      role="img"
      aria-label="A dispatcher claims lib/billing through the Ruby API and starts two agents with the store and its own id in their environment. The agents claim their files with alock. All three write to one Redis."
    >
      <Node title="dispatcher" detail='Agent::Lock.distributed, claims "lib/billing/**"' holder="dispatcher" />
      <p className="border-l-2 border-dashed border-soft py-1 pl-5 font-mono text-[0.8125rem] text-soft">
        starts each agent with AGENT_LOCK_REDIS_URL, AGENT_PARENT_ID and its own AGENT_ID
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        {AGENTS.map((agent) => (
          <Node key={agent.name} title={agent.name} detail={agent.claim} holder={agent.name} />
        ))}
      </div>
      <p className="border-l-2 border-dashed border-soft py-1 pl-5 font-mono text-[0.8125rem] text-soft">
        every claim is checked under one mutex
      </p>
      <div className="rounded-lg border-2 border-paint p-4">
        <p className="font-semibold">One store</p>
        <p className="mt-1 text-[0.9375rem] text-soft">
          The same lock documents, whoever wrote them. A lock taken by one side blocks the other.
        </p>
      </div>
    </div>
  );
}

export function OpenLanes() {
  return (
    <Section
      id="openlanes"
      title="Built for OpenLanes, usable by anything"
      lede={
        <>
          <p>
            <a href={SITE.openlanes} className="text-link">
              OpenLanes
            </a>{" "}
            is a software factory: it runs specialist agents over a repository until a brief becomes a pull request. Its
            dispatcher locks through the Ruby API, and the agents it launches lock with <C>alock</C>. Both write the
            same lock documents to the same store, so the two halves are one locker.
          </p>
          <p>
            The gem has no dependency on OpenLanes. Any harness, or a person with three terminals open, can use{" "}
            <C>alock</C> on its own.
          </p>
        </>
      }
    >
      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <DispatcherDiagram />
        </div>
        <CodeBlock code={DISPATCHER} language="ruby" title="The dispatcher's side" className="self-start lg:col-span-7" />
      </div>

      <h3 className="mt-16 text-[1.75rem]">Three things have to match</h3>
      <p className="mt-3 max-w-[46rem] text-soft">
        Each one fails silently when it does not: both sides are told they hold the scope.
      </p>
      <dl className="mt-6 grid gap-x-10 gap-y-6 md:grid-cols-3">
        {MUST_MATCH.map((item) => (
          <div key={item.what} className="border-t-2 border-paint pt-4">
            <dt className="font-semibold">{item.what}</dt>
            <dd className="mt-2 text-[0.9375rem] text-soft">
              {item.how} Otherwise: {item.otherwise.charAt(0).toLowerCase() + item.otherwise.slice(1)}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
