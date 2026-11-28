import type { ReactNode } from "react";
import { Container } from "./container";

/**
 * The bar that stays at the top of a page. It is a shade off the ground in
 * either theme, and the `top-bar` class lifts it on a shadow in the light one.
 */
export function TopBar({ children }: { children: ReactNode }) {
  return (
    <header className="top-bar sticky top-0 z-40 border-b border-hairline bg-bar/85 backdrop-blur-md">
      <Container className="flex h-16 items-center gap-6">{children}</Container>
    </header>
  );
}
