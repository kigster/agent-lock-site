"use client";

import type { ComponentProps, MouseEvent } from "react";
import { sendGTMEvent } from "@next/third-parties/google";
import { virtualPageView } from "@/lib/analytics";
import { SECTION_FADE } from "@/lib/design";

// Counts the picks, so a fade that was overtaken by a later one knows to stop.
let latest = 0;

/**
 * Counts a section pick as a page view. sendGTMEvent queues onto the
 * dataLayer even where Tag Manager is not loaded (previews, tests), so the
 * view is recorded either way and sent once the container is there.
 */
function reportView(target: HTMLElement, hash: string) {
  const heading = target.querySelector("h2")?.textContent ?? null;
  sendGTMEvent(virtualPageView(hash, window.location.origin, heading));
}

/**
 * Fades the page out, jumps to the section, and fades the page back in. Under
 * reduced motion it only jumps.
 */
async function fadeTo(stage: HTMLElement, target: HTMLElement, hash: string) {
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
  if (window.location.hash !== hash) {
    window.history.pushState(null, "", hash);
    reportView(target, hash);
  }
  // `instant` overrides the smooth scrolling the stylesheet asks for elsewhere.
  target.scrollIntoView({ behavior: "instant", block: "start" });
  // A native jump moves the keyboard's starting point; a prevented one has to.
  target.focus({ preventScroll: true });

  if (!leaving) return;
  stage.animate({ opacity: [0, 1] }, { duration: SECTION_FADE.in, easing: "ease-in" });
  leaving.cancel();
}

/**
 * A link to a section of the page it is on. It stays a plain `#hash` link, so
 * it works before the script loads and opens in a new tab like any other.
 */
export function SectionLink({ href, onClick, ...rest }: ComponentProps<"a"> & { href: `#${string}` }) {
  function pick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const target = document.getElementById(href.slice(1));
    const stage = document.querySelector("main");
    if (!target || !stage) return;

    event.preventDefault();
    void fadeTo(stage, target, href);
  }

  return <a {...rest} href={href} onClick={pick} />;
}
