// The scope rules of the agent-lock gem (lib/agent/lock/scope.rb, 5.0.0),
// ported so the demo refuses and grants exactly what `alock` would.

/** Scope.glob?: a wildcard anywhere in the text. */
const GLOB = /[*?[{]/;

/** The whole tree. */
const ALL = "**";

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

/**
 * How a scope is compared, never how it is stored: the gem folds case on every
 * filesystem, so `README.md` and `readme.md` are one claim.
 */
function folded(text: string): string {
  return text.toLowerCase();
}

function contains(outer: string, inner: string): boolean {
  return outer === "" || outer === inner || inner.startsWith(`${outer}/`);
}

/** Scope#same_as?: one claim, whatever case either was typed in. */
export function sameAs(a: string, b: string): boolean {
  return folded(a) === folded(b);
}

/** Scope#recursive?: the whole tree, or everything under one directory. */
export function recursive(pattern: string): boolean {
  return pattern === ALL || pattern === `${fixedPart(pattern)}/${ALL}`;
}

/**
 * Scope#twin: the same path had it been a directory when it was not, or the
 * reverse. A path claimed before it existed is stored as `lib`, and asked for
 * as `lib/**` ever after.
 *
 * @returns null for the whole tree and for any other glob
 */
export function twin(pattern: string): string | null {
  const fixed = fixedPart(pattern);
  if (fixed === "") return null;
  if (pattern === fixed) return `${pattern}/${ALL}`;
  return recursive(pattern) ? fixed : null;
}

/** Whether a stored lock's scope is the one asked for, or its twin, in any case. */
export function names(stored: string, asked: string): boolean {
  const other = twin(asked);
  return sameAs(stored, asked) || (other !== null && sameAs(stored, other));
}

/**
 * Two scopes conflict when one fixed part contains the other. This refuses more
 * often than it strictly must: guessing whether two globs can ever match the
 * same path costs somebody lost work when the guess is wrong.
 */
export function conflicts(a: string, b: string): boolean {
  if (sameAs(a, b)) return true;
  const fixedA = folded(fixedPart(a));
  const fixedB = folded(fixedPart(b));
  return contains(fixedA, fixedB) || contains(fixedB, fixedA);
}

/**
 * Whether holding `outer` already means holding `inner`. Only a scope that
 * takes everything under a path can promise that: one ending in `/**`, or one
 * with no wildcard at all, since no stranger can claim anything below it. A
 * partial glob such as `lib/*.rb` covers nothing but itself.
 */
export function covers(outer: string, inner: string): boolean {
  if (sameAs(outer, inner)) return true;
  if (!recursive(outer) && outer !== fixedPart(outer)) return false;
  return contains(folded(fixedPart(outer)), folded(fixedPart(inner)));
}

/** A scope needs quoting in a shell when the shell would expand it. */
export function quoted(scope: string): string {
  return GLOB.test(scope) ? `"${scope}"` : scope;
}
