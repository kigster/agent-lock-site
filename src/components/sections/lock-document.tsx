import { CodeBlock, Transcript } from "@/components/code";
import { Section } from "@/components/layout/section";
import { C } from "@/components/ui";

const DOCUMENT = `---
agent_id: backend
scope: workflow/**
status: active
pid: 69232
created_at: 2026-09-09T21:04:11Z
---
Rewriting the installer

## Progress
- 2026-09-09T21:14:02Z installer rewritten, specs still red`;

const INTERRUPTED = `$ alock acquire "workflow/**"
INTERRUPTED WORK on workflow/**, left by backend
  alock resume workflow/**   # take it back, notes and all
  alock break workflow/**    # throw it away and start over`;

export function LockDocument() {
  return (
    <Section
      id="document"
      title="A lock is a document, not a flag"
      lede={
        <p>
          Each lock is a small Markdown file: who holds the scope, what for, and a dated log of progress notes. An agent
          that runs into one learns what its holder was doing. A person can read the same file in an editor.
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
          <h3 className="text-title">A crash does not strand the tree</h3>
          <p className="mt-4 text-soft">
            A lock is cleared once its holder is provably gone. What happens next depends on whether anything was
            written down. With no notes, the lock is deleted. With notes, it becomes interrupted work: the claim is
            void, the record survives, and <C>acquire</C> will not silently overwrite it.
          </p>
          <Transcript session={INTERRUPTED} title="After a crash" className="mt-6" />
          <p className="mt-5 text-note text-soft">
            A live holder&rsquo;s lock is never cleared, however old. Past 120 quiet minutes it is tagged{" "}
            <C>STALE</C>, and taking it is a <C>break</C> that somebody announces first.
          </p>
        </div>
      </div>
    </Section>
  );
}
