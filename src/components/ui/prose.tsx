import type { ComponentProps, ReactNode } from "react";
import { linkTarget } from "@/lib/site";

/** Inline code in running text. Short on purpose: prose is full of it. */
export function C({ children }: { children: ReactNode }) {
  return <code className="prose-code">{children}</code>;
}

/**
 * A link in running text. `prominent` is for a link that stands by itself as
 * the next thing to do, such as the way out to the documentation. A link that
 * leaves the site opens in a new tab.
 */
export function TextLink({ prominent = false, className = "", ...rest }: ComponentProps<"a"> & { prominent?: boolean }) {
  return (
    <a
      {...linkTarget(rest.href)}
      {...rest}
      className={`text-link ${prominent ? "text-lede font-semibold" : ""} ${className}`}
    />
  );
}
