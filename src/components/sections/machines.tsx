import { Section } from "@/components/layout/section";
import { MachinesFlow } from "@/components/machines";
import { C, DataTable } from "@/components/ui";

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
    limit: "A holder elsewhere is trusted until its time limit.",
    detail: "No host can ask another whether a process is alive, so a lock held on another machine ends only when it expires: four hours after its last touch, by default.",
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

/** "How it works": two checkouts on two machines share one lock, animated. */
export function Machines() {
  return (
    <Section
      id="how-it-works"
      title="How it works: two machines, one lock"
      lede={
        <p>
          A lock is about a repository and the files in it, not about where a checkout sits on disk. Point every machine
          at one Redis with <C>REDIS_URL</C>, and each clone reads the same locks, wherever it lives. With no Redis, the
          file store needs nothing installed.
        </p>
      }
    >
      <MachinesFlow />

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
