export interface Column<Key extends string> {
  key: Key;
  header: string;
  /** Commands, scopes and paths are set in the mono face. */
  mono?: boolean;
  /** A command a visitor types, named in black Cairo in the accent's yellow. */
  command?: boolean;
  /** Defaults to ink for the first column and soft for the rest. */
  tone?: "ink" | "soft";
  strong?: boolean;
  nowrap?: boolean;
}

const CAPTIONS = {
  note: "pb-3 text-left text-soft",
  title: "pb-3 text-left font-condensed text-title font-semibold leading-none text-ink",
} as const;

function cellClass<Key extends string>(column: Column<Key>, index: number, last: boolean): string {
  const tone = column.tone ?? (index === 0 ? "ink" : "soft");
  return [
    "py-2.5",
    last ? "" : "pr-6",
    column.mono ? "font-mono text-code" : "",
    // Mono is set at 600 by the stylesheet; a cell must not reset it to 400.
    column.command ? "font-black text-accent-ink" : column.strong ? "font-semibold" : column.mono ? "" : "font-normal",
    column.nowrap ? "whitespace-nowrap" : "",
    tone === "soft" && !column.command ? "text-soft" : "",
  ]
    .filter(Boolean)
    .join(" ");
}

/**
 * A table of facts. The first column names the row, so it is the row header.
 * `scroll` lets a wide table scroll sideways by itself on a phone, where the
 * page must not.
 */
export function DataTable<Key extends string>({
  columns,
  rows,
  caption,
  captionAs = "note",
  scroll = false,
  className = "",
}: {
  columns: readonly Column<Key>[];
  rows: readonly Record<Key, string>[];
  caption?: string;
  captionAs?: keyof typeof CAPTIONS;
  scroll?: boolean;
  className?: string;
}) {
  const [rowHeader, ...rest] = columns;

  const table = (
    <table className={`text-left text-note ${scroll ? "w-full min-w-[40rem]" : className}`}>
      {caption ? <caption className={CAPTIONS[captionAs]}>{caption}</caption> : null}
      <thead className="text-soft">
        <tr className="border-y border-hairline">
          {columns.map((column, index) => (
            <th key={column.key} scope="col" className={`py-2.5 font-normal ${index === columns.length - 1 ? "" : "pr-6"}`}>
              {column.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row[rowHeader.key]} className="border-b border-hairline align-top">
            <th scope="row" className={cellClass(rowHeader, 0, rest.length === 0)}>
              {row[rowHeader.key]}
            </th>
            {rest.map((column, index) => (
              <td key={column.key} className={cellClass(column, index + 1, index === rest.length - 1)}>
                {row[column.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );

  return scroll ? <div className={`overflow-x-auto ${className}`}>{table}</div> : table;
}
