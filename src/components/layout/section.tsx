import type { ReactNode } from "react";

/** One titled band of the page. The heading and its lede keep a readable measure. */
export function Section({
  id,
  title,
  lede,
  children,
}: {
  id: string;
  title: string;
  lede?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-hairline py-20 sm:py-28">
      <div className="mx-auto max-w-[76rem] px-5 sm:px-8">
        <div className="max-w-[46rem]">
          <h2 id={`${id}-title`} className="text-[clamp(2.25rem,5.2vw,3.75rem)]">
            {title}
          </h2>
          {lede ? <div className="mt-6 space-y-4 text-[1.125rem] text-soft">{lede}</div> : null}
        </div>
        <div className="mt-12 sm:mt-14">{children}</div>
      </div>
    </section>
  );
}

/** Inline code in running text. */
export function C({ children }: { children: ReactNode }) {
  return <code className="prose-code">{children}</code>;
}
