import { CodeBlock } from "@/components/code";
import { Section } from "@/components/layout/section";
import { C } from "@/components/ui";

const BASICS = `require "agent/lock"

locker = Agent::Lock.local   # the file store, built once
me     = { agent_id: "backend-agent" }

locker.acquire "lib/billing/**", "invoice rewrite", ttl: "8h", **me
locker.note    "lib/billing/**", "specs still red", **me
locker.renew   "lib/billing/**", **me   # its clock starts over
locker.check("lib/billing/tax.rb", **me).status   # => :mine

locker.release_all(**me)`;

const BLOCK = `locker.acquire("lib/billing/**", "totals", **me) do |lock|
  lock.status   # => :acquired
  rewrite_invoices
end   # released here, even when the block raises`;

const ASYNC = `locker = Agent::Lock::Facade.new(
  strategies: %w[redis], async: true
)

future = locker.async.acquire(
  "lib/billing/**", "invoice rewrite", **me
)
future.value!.status   # => :acquired, or raises Refused

locker.async.release("lib/billing/**", **me).wait`;

const LOCKERS = [
  { call: "Agent::Lock.local", does: "The file store. Cheap and fast for many agents on one machine." },
  { call: "Agent::Lock.distributed", does: "Redis, one locker per URL. Raises when that Redis does not answer." },
  { call: "Agent::Lock.facade", does: "Prefers Redis and falls back to the file store, as alock does by default." },
] as const;

export function RubyApi() {
  return (
    <Section
      id="ruby"
      title="The same locker, from Ruby"
      lede={
        <p>
          agent-lock was built CLI-first, so any language and any agent framework can use it. Every command is also a
          method on <C>Agent::Lock::Facade</C>, <C>renew</C> included, which runs in-process and saves a fork per call.
          Where the command would print a refusal, the method raises <C>Agent::Lock::Refused</C>. Every lock method takes{" "}
          <C>ttl:</C>, and <C>break_lock</C> and <C>release</C> take <C>branch:</C>.
        </p>
      }
    >
      <div className="grid gap-x-10 gap-y-8 lg:grid-cols-2">
        <div className="grid content-start gap-8">
          <CodeBlock code={BASICS} language="ruby" title="Claim, note, check, release" />
          <dl className="grid gap-5">
            {LOCKERS.map((locker) => (
              <div key={locker.call} className="grid gap-x-6 gap-y-1 sm:grid-cols-[13.5rem_1fr]">
                <dt className="font-mono text-code">{locker.call}</dt>
                <dd className="text-note text-soft">{locker.does}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="grid content-start gap-8">
          <CodeBlock code={BLOCK} language="ruby" title="Acquire with a block" />
          <CodeBlock code={ASYNC} language="ruby" title="Async, with futures" />
        </div>
      </div>
    </Section>
  );
}
