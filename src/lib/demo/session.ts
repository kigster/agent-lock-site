import { acquire, commandLine, exitCode, outputLines, ownLockAt, release } from "@/lib/locks";
import type { Lock, Outcome } from "@/lib/locks";
import { DISPATCHER, BACKEND, FRONTEND, castMember } from "./cast";
import type { CastMember } from "./cast";

/** One command and what it printed. */
export type Entry = {
  id: number;
  command: string;
  lines: string[];
  exit: 0 | 1 | null;
};

/** One claim the demo plays by itself before handing over. */
export type Step = {
  holder: CastMember;
  scope: string;
  intent: string;
  since: string;
};

export type Session = {
  locks: Lock[];
  entries: Entry[];
  /** How many scripted steps have run. */
  played: number;
};

export type Action =
  | { type: "play" }
  | { type: "claim"; holderId: string; scope: string; since: string }
  | { type: "reset" };

/** What a visitor's claim says it is for. */
export const VISITOR_INTENT = "trying alock out";

export const SCRIPT: readonly Step[] = [
  { holder: FRONTEND, scope: "lib/billing/tax.rb", intent: "", since: "2026-11-27T19:15:31Z" },
  { holder: FRONTEND, scope: "app/views/**", intent: "invoice page", since: "2026-11-27T19:15:48Z" },
];

const OPENING_LOCKS: readonly Lock[] = [
  {
    scope: "lib/billing/**",
    holder: DISPATCHER.id,
    parentId: DISPATCHER.parentId,
    intent: "plan 003.00: build",
    since: "2026-11-27T19:12:40Z",
  },
  {
    scope: "lib/billing/tax.rb",
    holder: BACKEND.id,
    parentId: BACKEND.parentId,
    intent: "tax rounding",
    since: "2026-11-27T19:14:05Z",
  },
];

const OPENING_ENTRIES: readonly Entry[] = [
  {
    id: 0,
    command: "# the dispatcher holds lib/billing/** through the Ruby API",
    lines: [],
    exit: null,
  },
  {
    id: 1,
    command: commandLine(BACKEND, "acquire", "lib/billing/tax.rb", "tax rounding"),
    lines: ["ACQUIRED lib/billing/tax.rb  (holder: backend)"],
    exit: 0,
  },
];

/** The scene before anything is played. */
export function openingSession(): Session {
  return { locks: [...OPENING_LOCKS], entries: [...OPENING_ENTRIES], played: 0 };
}

/** The scene once the script has run, which is where a visitor takes over. */
export function playedSession(): Session {
  return playedFrom(openingSession());
}

function playedFrom(session: Session): Session {
  let current = session;
  while (!ready(current)) current = play(current);
  return current;
}

/** The command line a scripted step types. */
export function stepCommand(step: Step): string {
  return commandLine(step.holder, "acquire", step.scope, step.intent, step.holder.bare);
}

/** Whether the script has finished and a visitor may claim. */
export function ready(session: Session): boolean {
  return session.played >= SCRIPT.length;
}

function record(session: Session, command: string, outcome: Outcome, locks: Lock[]): Session {
  const entry: Entry = {
    id: session.entries.length,
    command,
    lines: outputLines(outcome),
    exit: exitCode(outcome),
  };
  return { ...session, locks, entries: [...session.entries, entry] };
}

function play(session: Session): Session {
  const step = SCRIPT[session.played];
  if (!step) return session;
  const result = acquire(session.locks, step.holder, step.scope, step.intent, step.since);
  return { ...record(session, stepCommand(step), result.outcome, result.locks), played: session.played + 1 };
}

// Clicking a scope you hold gives it back; clicking anything else asks for it.
function claim(session: Session, holderId: string, scope: string, since: string): Session {
  const holder = castMember(holderId);
  if (ownLockAt(session.locks, holder, scope)) {
    const result = release(session.locks, holder, scope);
    return record(session, commandLine(holder, "release", scope, "", holder.bare), result.outcome, result.locks);
  }
  const result = acquire(session.locks, holder, scope, VISITOR_INTENT, since);
  const command = commandLine(holder, "acquire", scope, VISITOR_INTENT, holder.bare);
  return record(session, command, result.outcome, result.locks);
}

export function reduce(session: Session, action: Action): Session {
  switch (action.type) {
    case "play":
      return play(session);
    case "claim":
      // A visitor who clicks before the script ends skips the rest of it.
      return claim(playedFrom(session), action.holderId, action.scope, action.since);
    case "reset":
      return playedSession();
  }
}
