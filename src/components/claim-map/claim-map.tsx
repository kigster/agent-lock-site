"use client";

import { CAST, PLAYABLE, REPOSITORY } from "@/lib/demo";
import { TerminalView } from "./terminal-view";
import { TreeView } from "./tree-view";
import { useClaimMap } from "./use-claim-map";

function Legend() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[0.8125rem]" aria-label="Who holds what">
      {CAST.map((member) => (
        <li key={member.id} className="flex items-center gap-2" title={member.role}>
          <span className="h-3 w-[5px] rounded-full" style={{ background: `var(--holder-${member.id})` }} />
          <span className="font-mono">{member.id}</span>
        </li>
      ))}
    </ul>
  );
}

function ActorPicker({ actorId, onPick }: { actorId: string; onPick: (id: string) => void }) {
  return (
    <fieldset className="flex flex-wrap items-center gap-x-5 gap-y-2">
      <legend className="float-left mr-5 text-[0.9375rem] text-soft">Claim as</legend>
      {PLAYABLE.map((member) => (
        <label key={member.id} className="flex cursor-pointer flex-wrap items-center gap-x-2 text-[0.9375rem]">
          <input
            type="radio"
            name="claim-as"
            value={member.id}
            checked={actorId === member.id}
            onChange={() => onPick(member.id)}
            className="size-4 accent-(--paint)"
          />
          <span className="whitespace-nowrap font-mono font-semibold" style={{ color: `var(--holder-${member.id})` }}>
            {member.id}
          </span>
          <span className="text-soft">{member.role.toLowerCase()}</span>
        </label>
      ))}
    </fieldset>
  );
}

/**
 * The hero demo: a repository on the left, an alock session on the right. It
 * plays two claims by itself, then every file and folder is a button that
 * claims that path as whoever the visitor picked.
 */
export function ClaimMap() {
  const { session, isReady, typing, actorId, setActorId, claim, reset } = useClaimMap();

  return (
    <div
      className="overflow-hidden rounded-xl border border-hairline bg-plate shadow-[0_30px_80px_-40px_rgb(0_0_0/0.55)]"
      data-testid="claim-map"
      data-ready={isReady}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-b border-hairline px-4 py-3">
        <p className="font-mono text-[0.8125rem]">
          <span className="font-semibold">{REPOSITORY.name}</span>
          <span className="text-soft"> on branch {REPOSITORY.branch}</span>
        </p>
        <Legend />
      </div>

      <div className="grid sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <TreeView locks={session.locks} onClaim={claim} />
        <div className="asphalt relative border-t border-hairline bg-well text-ink sm:border-l sm:border-t-0">
          <TerminalView entries={session.entries} typing={typing} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-hairline px-4 py-3.5">
        <ActorPicker actorId={actorId} onPick={setActorId} />
        <button
          type="button"
          onClick={reset}
          className="cursor-pointer rounded border border-hairline px-3 py-1 text-[0.875rem] text-soft transition-colors hover:border-soft hover:text-ink"
        >
          Reset the demo
        </button>
      </div>
    </div>
  );
}
