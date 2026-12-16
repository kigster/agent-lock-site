// Facade for the lock rules. Everything outside this directory imports from here.
export { acquire, locksCovering, ownLockAt, release } from "./engine";
export { commandLine, exitCode, outputLines } from "./format";
export type { Verb } from "./format";
export { conflicts, covers, fixedPart, names, quoted, recursive, sameAs, twin } from "./scope";
export type { AcquireOutcome, Holder, Lock, Outcome, ReleaseOutcome } from "./types";
