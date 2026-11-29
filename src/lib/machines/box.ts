/**
 * Draw a table the way `alock show` draws one: a box of light rules, one space
 * of padding in every cell, each column as wide as its widest cell, and a rule
 * under the header.
 *
 * The capture swaps a temporary path for a shorter one, which changes the last
 * column's width, so the table is redrawn from its cells instead of edited.
 */
export function boxTable(header: readonly string[], rows: readonly (readonly string[])[]): string[] {
  const widths = header.map((title, column) => Math.max(title.length, ...rows.map((row) => row[column]?.length ?? 0)));
  const rule = (left: string, join: string, right: string) =>
    left + widths.map((width) => "─".repeat(width + 2)).join(join) + right;
  const line = (cells: readonly string[]) =>
    `│ ${widths.map((width, column) => (cells[column] ?? "").padEnd(width)).join(" │ ")} │`;

  return [rule("┌", "┬", "┐"), line(header), rule("├", "┼", "┤"), ...rows.map(line), rule("└", "┴", "┘")];
}
