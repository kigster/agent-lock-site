"use client";

import { useSyncExternalStore } from "react";
import { currentPage, onPageChange } from "./pages";

/**
 * The page on show, read from `data-page` on <html> and followed as it
 * changes (a pick, Back, Forward). The server cannot know it, so it renders
 * none; hydration then picks up what the boot script set.
 */
export function useCurrentPage(): string | null {
  return useSyncExternalStore(onPageChange, currentPage, () => null);
}
