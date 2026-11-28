import type { ReactNode } from "react";
import { Container } from "@/components/ui";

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
    <section id={id} tabIndex={-1} aria-labelledby={`${id}-title`} className="border-t border-hairline py-20 sm:py-28">
      <Container>
        <div className="max-w-measure">
          <h2 id={`${id}-title`} className="text-headline">
            {title}
          </h2>
          {lede ? <div className="mt-6 space-y-4 text-lede text-soft">{lede}</div> : null}
        </div>
        <div className="mt-12 sm:mt-14">{children}</div>
      </Container>
    </section>
  );
}
