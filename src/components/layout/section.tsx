import type { ReactNode } from "react";
import { Container } from "@/components/ui";

/** One titled band of the page. The heading and its lede run the content's full width, and wrap only where it ends. */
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
    <section id={id} tabIndex={-1} aria-labelledby={`${id}-title`} className="border-t border-hairline pt-10 pb-20 sm:pt-18 sm:pb-28">
      <Container>
        <div>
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
