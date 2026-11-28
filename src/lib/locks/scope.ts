// The scope rules of the agent-lock gem (lib/agent/lock/scope.rb), ported so the
// demo refuses and grants exactly what `alock` would.

const GLOB = /[*?[\]{}]/;

/**
 * The leading path segments that contain no glob character.
 * `lib/billing/**` has the fixed part `lib/billing`; `**` has none.
 */
export function fixedPart(pattern: string): string {
  const fixed: string[] = [];
  for (const segment of pattern.split("/")) {
    if (GLOB.test(segment)) break;
    fixed.push(segment);
  }
  return fixed.join("/");
}

function contains(outer: string, inner: string): boolean {
  return outer === "" || outer === inner || inner.startsWith(`${outer}/`);
}

/**
 * Two scopes conflict when one fixed part contains the other. This refuses more
 * often than it strictly must: guessing whether two globs can ever match the
 * same path costs somebody lost work when the guess is wrong.
 */
export function conflicts(a: string, b: string): boolean {
  if (a === b) return true;
  const fixedA = fixedPart(a);
  const fixedB = fixedPart(b);
  return contains(fixedA, fixedB) || contains(fixedB, fixedA);
}

/**
 * Whether holding `outer` already means holding `inner`. Only a scope that
 * takes everything under a directory can promise that.
 */
export function covers(outer: string, inner: string): boolean {
  if (outer === inner) return true;
  if (outer !== "**" && !outer.endsWith("/**")) return false;
  return contains(fixedPart(outer), fixedPart(inner));
}

/** A scope needs quoting in a shell when the shell would expand it. */
export function quoted(scope: string): string {
  return GLOB.test(scope) ? `"${scope}"` : scope;
}
