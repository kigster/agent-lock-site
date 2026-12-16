export type LineKind = "command" | "granted" | "refused" | "held" | "comment" | "plain";

// `release-all` indents each RELEASED under its repository, so a verdict may be indented.
const GRANTED = /^\s*(ACQUIRED|ALREADY YOURS|RELEASED|RENEWED|NOTED|FREE|YOURS)\b/;
const HELD = /^\s*(HELD|INTERRUPTED WORK|NOT LOCKED|AMBIGUOUS)\b/;

/**
 * Sort one line of an `alock` session by what it means, so a static transcript
 * and the live demo colour their lines by one rule.
 */
export function classifyLine(line: string): LineKind {
  if (line.startsWith("$ ")) return "command";
  if (line.trimStart().startsWith("#")) return "comment";
  if (GRANTED.test(line)) return "granted";
  if (line.startsWith("REFUSED")) return "refused";
  if (HELD.test(line)) return "held";
  return "plain";
}

/**
 * Split a command from the comment that trails it, at the first ` # ` or
 * run of spaces before a `#`.
 */
export function splitComment(command: string): { code: string; comment: string } {
  const at = command.search(/\s+#\s/);
  if (at === -1) return { code: command, comment: "" };
  return { code: command.slice(0, at), comment: command.slice(at) };
}
