import { conflicts, covers, names, twin } from "./scope";
import type { AcquireOutcome, Holder, Lock, ReleaseOutcome } from "./types";

// Mirrors Manager#why_not and Manager#release in the gem (5.0.x): the order of
// these checks is the order a caller can do something about them.

/** Everything except my own lock and my parent's blocks me. */
function blocks(lock: Lock, holder: Holder): boolean {
  return lock.holder !== holder.id && lock.holder !== holder.parentId;
}

/**
 * Decide one claim against the locks already held.
 *
 * @returns the outcome, and the lock list after it
 */
export function acquire(
  locks: readonly Lock[],
  holder: Holder,
  scope: string,
  intent: string,
  since: string,
): { outcome: AcquireOutcome; locks: Lock[] } {
  const overlapping = locks.filter((lock) => conflicts(lock.scope, scope));
  const unchanged = [...locks];

  // First, because no amount of waiting fixes it: asking for exactly the
  // parent's scope would leave nothing for a sibling to be kept out of.
  // Found by id, as Lookup#among does: the scope as typed, or its twin.
  const umbrella = overlapping.find(
    (lock) => lock.holder === holder.parentId && (lock.scope === scope || lock.scope === twin(scope)),
  );
  if (umbrella) return { outcome: { status: "parent_scope", lock: umbrella }, locks: unchanged };

  const blocking = overlapping.filter((lock) => blocks(lock, holder));
  if (blocking.length > 0) return { outcome: { status: "held", blocking }, locks: unchanged };

  const mine = overlapping.find((lock) => lock.holder === holder.id && covers(lock.scope, scope));
  if (mine) return { outcome: { status: "already_mine", lock: mine }, locks: unchanged };

  const lock: Lock = { scope, holder: holder.id, parentId: holder.parentId, intent, since };
  return { outcome: { status: "acquired", lock }, locks: [...locks, lock] };
}

/**
 * Give back the lock on this scope, if it is the holder's own. As Lookup#locate
 * does, it is found in any case, and under the scope's twin.
 */
export function release(
  locks: readonly Lock[],
  holder: Holder,
  scope: string,
): { outcome: ReleaseOutcome; locks: Lock[] } {
  const atScope = locks.filter((lock) => names(lock.scope, scope));
  const lock = atScope.find((candidate) => candidate.holder === holder.id) ?? atScope[0];

  if (!lock) return { outcome: { status: "not_found", scope }, locks: [...locks] };
  if (lock.holder !== holder.id) return { outcome: { status: "refused", lock }, locks: [...locks] };
  return { outcome: { status: "released", lock }, locks: locks.filter((other) => other !== lock) };
}

/** The holder's own lock on this scope, the one `release` would give back, if any. */
export function ownLockAt(locks: readonly Lock[], holder: Holder, scope: string): Lock | undefined {
  return locks.find((lock) => names(lock.scope, scope) && lock.holder === holder.id);
}

/** Every lock whose scope takes in this path, widest first. */
export function locksCovering(locks: readonly Lock[], scope: string): Lock[] {
  return locks.filter((lock) => covers(lock.scope, scope));
}
