"use client";

import { CAST, TREE } from "@/lib/demo";
import type { TreeNode } from "@/lib/demo";
import { locksCovering } from "@/lib/locks";
import type { Lock } from "@/lib/locks";

function paint(holderId: string): string {
  return `var(--holder-${holderId})`;
}

// One painted lane per holder, in a gutter down the left of the tree. A lane is
// filled on every row its holder's lock takes in, so a claim reads as a stripe
// of marking paint running the length of what it covers.
function Lanes({ covering, scope }: { covering: Lock[]; scope: string }) {
  return (
    <span className="flex h-full shrink-0 gap-[3px]" aria-hidden="true">
      {CAST.map((member) => {
        const lock = covering.find((candidate) => candidate.holder === member.id);
        const starts = lock?.scope === scope;
        return (
          <span
            key={member.id}
            className="w-[5px] data-[starts=true]:mt-[5px] data-[starts=true]:rounded-t-full"
            data-starts={starts}
            style={lock ? { background: paint(member.id) } : undefined}
          />
        );
      })}
    </span>
  );
}

function Row({ node, locks, onClaim }: { node: TreeNode; locks: Lock[]; onClaim: (scope: string) => void }) {
  const covering = locksCovering(locks, node.scope);
  const rooted = covering.filter((lock) => lock.scope === node.scope);
  const holders = covering.map((lock) => lock.holder).join(", ");
  const kind = node.directory ? "folder" : "file";
  // The accessible name has to start with the text a sighted user sees on the
  // row, or speech-input users cannot name the button they are looking at.
  const visible = [node.name, ...rooted.map((lock) => lock.holder)].join(" ");

  return (
    <li>
      <button
        type="button"
        onClick={() => onClaim(node.scope)}
        data-path={node.path}
        data-held-by={holders}
        aria-label={`${visible}: claim ${kind} ${node.path}${holders ? `, held by ${holders}` : ", free"}`}
        className="group flex h-[1.6875rem] w-full cursor-pointer items-stretch gap-3 pl-4 pr-3 text-left hover:bg-ink/[0.06] focus-visible:bg-ink/[0.06] focus-visible:outline-offset-[-2px]"
      >
        <Lanes covering={covering} scope={node.scope} />
        <span className="flex min-w-0 flex-1 items-center gap-3">
          <span
            className={`truncate ${node.directory ? "font-semibold text-ink" : "text-ink/85"}`}
            style={{ paddingLeft: `${node.depth * 1.125}rem` }}
          >
            {node.name}
          </span>
          <span className="ml-auto flex shrink-0 gap-2">
            {rooted.map((lock) => (
              <span key={lock.holder} className="text-[0.75rem] font-semibold" style={{ color: paint(lock.holder) }}>
                {lock.holder}
              </span>
            ))}
          </span>
        </span>
      </button>
    </li>
  );
}

/** The demo repository. Every row is a button that claims that path. */
export function TreeView({ locks, onClaim }: { locks: Lock[]; onClaim: (scope: string) => void }) {
  return (
    <ul className="py-3 font-mono text-[0.8125rem]" aria-label="Files in acme/shop">
      {TREE.map((node) => (
        <Row key={node.path} node={node} locks={locks} onClaim={onClaim} />
      ))}
    </ul>
  );
}
