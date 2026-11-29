"use client";

import { useEffect } from "react";
import { pageFor, showPage } from "./pages";

/** Follows the address on Back and Forward, which change it without a pick from the bar. */
export function PageSync() {
  useEffect(() => {
    const follow = () => {
      const page = pageFor(window.location.pathname);
      if (!page) return;
      showPage(page);
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    window.addEventListener("popstate", follow);
    return () => window.removeEventListener("popstate", follow);
  }, []);

  return null;
}
