import { CodeBlock, Transcript } from "@/components/code";
import { Section } from "@/components/layout/section";
import { C } from "@/components/ui";

// The shape alock 5.0.0 writes, with the machine's own values replaced by
// fictional ones. `machine` is a keyed hash, never the raw id.
const DOCUMENT = `---
id: workflow-all-52967d8f
agent_id: backend
parent_agent_id: claude-773d8452
scope: workflow/**
tree: "/Users/turing/shop"
tree_id: 6E1A0C42-9B7D-4F3E-A1C5-2D8B0F64E917:16777229:614841005
repo: github.com/acme/shop
branch: main
worktree: false
pid: 69232
started_at: '2026-09-09T21:03:58Z'
host: turing-laptop
machine: 3b9e07c2a4d1f68e5c0b7a92d4e1f306
boot_session: 6E1A0C42-9B7D-4F3E-A1C5-2D8B0F64E917
created_at: '2026-09-09T21:04:11Z'
updated_at: '2026-09-09T21:14:02Z'
ttl: 14400
status: active
frozen_paths: []
---

Rewriting the installer

## Progress
- 2026-09-09T21:14:02Z installer rewritten, specs still red`;

const INTERRUPTED = `$ alock acquire "workflow/**"
INTERRUPTED WORK on workflow/**, left by backend
  alock resume 'workflow/**'   # take it back, notes and all
  alock break 'workflow/**'    # throw it away and start over`;

export function LockDocument() {
  return (
    <Section
      id="document"
      title="A lock is a document, not a flag"
      lede={
        <p>
          Each lock is a small Markdown file: who holds the scope, where, until when, what for, and a dated log of
          progress notes. An agent that runs into one learns what its holder was doing. A person can read the same file
          in an editor.
        </p>
      }
    >
      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-2">
        <div>
          <CodeBlock code={DOCUMENT} language="markdown" title="One lock, as stored" />
          <p className="mt-5 text-note text-soft">
            The file store lives in <C>.git/agent-locks</C>, where git cannot track it and <C>git clean -xdf</C> cannot
            reach it. Every worktree of the repository resolves to the same directory.
          </p>
        </div>

        <div>
          <h3 className="text-title">Every lock expires</h3>
          <p className="mt-4 text-soft">
            A lock ends at its time limit, four hours by default, after its holder last touched it, whether or not the
            holder is still running. Claiming
            the scope again, <C>alock note</C> and <C>alock renew</C> each start the clock over. <C>ttl</C> in the
            record is that limit in seconds, and <C>--json</C> adds the <C>expires_at</C> it works out to.
          </p>
          <p className="mt-4 text-note text-soft">
            Set another limit with <C>--ttl 8h</C>, <C>AGENT_LOCK_TTL_SECONDS</C> or <C>agent_lock.ttl</C> in{" "}
            <C>.openlanes.yml</C>, in that order. The minimum is one minute, and <C>0</C> or <C>forever</C> is refused:
            a lock that never expires strands the tree when its holder is lost on another machine.
          </p>

          <h3 className="mt-12 text-title">A crash does not strand the tree</h3>
          <p className="mt-4 text-soft">
            A lock ends sooner when its holder is provably gone, judged by the node it ran on, its{" "}
            <C>machine</C> and <C>boot_session</C>, rather than its host name. A holder that died with no notes leaves
            nothing behind. One with notes leaves interrupted work: the claim is void, the record survives for one more
            time limit, and <C>acquire</C> will not silently overwrite it.
          </p>
          <Transcript session={INTERRUPTED} title="After a crash" className="mt-6" />
          <p className="mt-5 text-note text-soft">
            A lock nobody touched for 120 minutes is tagged <C>STALE</C>, which only says so. The time limit is what ends
            it. Taking a stale lock early is a <C>break</C> that somebody announces first.
          </p>
        </div>
      </div>
    </Section>
  );
}
