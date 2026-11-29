"use client";

import type { ComponentProps, MouseEvent } from "react";
import { sendGTMEvent } from "@next/third-parties/google";
import { virtualPageView } from "@/lib/analytics";
import { SECTION_FADE } from "@/lib/design";
import { pageFor, pathFor, showPage } from "./pages";
import { useCurrentPage } from "./use-current-page";

// Counts the picks, so a fade that was overtaken by a later one knows to stop.
let latest = 0;

/**
 * Counts a section pick as a page view. sendGTMEvent queues onto the
 * dataLayer even where Tag Manager is not loaded (previews, tests), so the
 * view is recorded either way and sent once the container is there.
 */
function reportView(target: HTMLElement, page: string) {
  const heading = target.querySelector("h2")?.textContent ?? null;
  sendGTMEvent(virtualPageView(`#${page}`, window.location.origin, heading));
}

/**
 * Fades the page out, swaps in the section as the only one shown, and fades
 * the page back in. Under reduced motion it only swaps.
 */
async function fadeTo(stage: HTMLElement, target: HTMLElement, page: string) {
  const turn = ++latest;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // A second pick during a fade cancels it; its `finished` rejects below.
  stage.getAnimations().forEach((animation) => animation.cancel());

  const leaving = still
    ? null
    : stage.animate({ opacity: [1, 0] }, { duration: SECTION_FADE.out, easing: "ease-out", fill: "forwards" });
  await leaving?.finished.catch(() => undefined);
  if (turn !== latest) return;

  // The address names the section, so the link can be shared and Back works.
  // Next.js folds a native pushState into its own router state. Picking the
  // page already on show moves nothing, so it counts as no view.
  const path = pathFor(page);
  if (window.location.pathname !== path) {
    window.history.pushState(null, "", path);
    reportView(target, page);
  }
  showPage(page);
  // `instant` overrides the smooth scrolling the stylesheet asks for elsewhere.
  window.scrollTo({ top: 0, behavior: "instant" });
  // A native jump moves the keyboard's starting point; a prevented one has to.
  target.focus({ preventScroll: true });

  if (!leaving) return;
  stage.animate({ opacity: [0, 1] }, { duration: SECTION_FADE.in, easing: "ease-in" });
  leaving.cancel();
}

/**
 * A link to one of the page's sections, at its own path. Each path is a real
 * route serving the same page, so the link works before the script loads and
 * opens in a new tab like any other; with the script, it swaps sections in
 * place instead of loading anything. The link to the page on show says so,
 * with aria-current; the bar styles that (`header nav [aria-current]`).
 */
export function SectionLink({ href, onClick, ...rest }: ComponentProps<"a"> & { href: `/${string}` }) {
  const current = useCurrentPage();
  const own = pageFor(href);
  // The hero is home, not a section: the logo that links to it is never "current".
  const here = own !== null && own !== "top" && own === current;

  function pick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const page = pageFor(href);
    const target = page ? document.getElementById(page) : null;
    const stage = document.querySelector("main");
    if (!page || !target || !stage) return;

    event.preventDefault();
    void fadeTo(stage, target, page);
  }

  return <a {...rest} href={href} onClick={pick} aria-current={here ? "page" : undefined} />;
}
