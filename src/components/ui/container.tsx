import type { ReactNode } from "react";

/** The content column: as wide as the page gets, with the gutter a phone needs. */
export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-page px-5 sm:px-8 ${className}`}>{children}</div>;
}
