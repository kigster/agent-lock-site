import type { ReactNode } from "react";

/**
 * Up to three statements side by side, each under a rule of brand red. For the
 * handful of things a section most needs a reader to leave with.
 */
export function RuledList({
  items,
  className = "",
}: {
  items: readonly { term: string; detail: ReactNode }[];
  className?: string;
}) {
  return (
    <dl className={`grid gap-x-10 gap-y-6 md:grid-cols-3 ${className}`}>
      {items.map((item) => (
        <div key={item.term} className="border-t-2 border-brand pt-4">
          <dt className="font-semibold">{item.term}</dt>
          <dd className="mt-2 text-note text-soft">{item.detail}</dd>
        </div>
      ))}
    </dl>
  );
}
