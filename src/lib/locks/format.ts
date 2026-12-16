import { quoted } from "./scope";
import type { Holder, Lock, Outcome } from "./types";

// The strings below are the ones the gem's CLI prints in 5.0.0 (cli/commands/acquire.rb,
// release.rb and base.rb), so the demo reads like a real terminal session.

export type Verb = "acquire" | "release";

/**
 * The command line a holder would type. A holder with no `AGENT_ID` of its own
 * runs `alock` bare.
 */
export function commandLine(holder: Holder, verb: Verb, scope: string, intent = "", bare = false): string {
  const prefix = bare ? "" : `AGENT_ID=${holder.id} `;
  const suffix = verb === "acquire" && intent ? ` "${intent}"` : "";
  return `${prefix}alock ${verb} ${quoted(scope)}${suffix}`;
}

function heldLines(lock: Lock): string[] {
  const lines = [`HELD  ${lock.scope}  by ${lock.holder}  since ${lock.since}`];
  if (lock.intent) lines.push(`      intent: ${lock.intent}`);
  return lines;
}

/** What `alock` prints for an outcome, one array entry per line. */
export function outputLines(outcome: Outcome): string[] {
  switch (outcome.status) {
    case "acquired":
      return [`ACQUIRED ${outcome.lock.scope}  (holder: ${outcome.lock.holder})`];
    case "already_mine":
      return [`ALREADY YOURS ${outcome.lock.scope}`];
    case "held":
      return ["REFUSED, do not write here", ...outcome.blocking.flatMap(heldLines)];
    case "parent_scope":
      return [
        `REFUSED: ${outcome.lock.scope} is your parent's (${outcome.lock.holder}) whole claim; ` +
          "claim a narrower scope inside it",
      ];
    case "released":
      return [`RELEASED ${outcome.lock.scope}`];
    case "not_found":
      return [`NOT LOCKED ${outcome.scope}`];
    case "refused":
      return [`REFUSED: ${outcome.lock.scope} is held by ${outcome.lock.holder}, not you`];
  }
}

/** Exit 0 means write there (or it is released); exit 1 means do not. */
export function exitCode(outcome: Outcome): 0 | 1 {
  return outcome.status === "acquired" || outcome.status === "already_mine" || outcome.status === "released" ? 0 : 1;
}
