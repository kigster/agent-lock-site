/**
 * The hero's opening: while the headline types for the first time, the copy
 * under it and the footer wait, then fade in one after another. It plays once
 * per visit. `data-intro` on <html> carries it: "pending" while the headline
 * types, "done" once its check mark lands. With neither (another page opened
 * first, less motion asked for, no script) nothing is ever held back.
 *
 * The fade itself, and the 200ms between blocks, live with `.reveal` in
 * globals.css.
 */

/** How long the copy waits at most, should the headline never finish (a tab opened in the background). */
export const INTRO_FALLBACK_MS = 8000;

/** Runs before first paint, after the page is chosen: holds the copy back on the hero page only. */
export const HOLD_INTRO = `(function(){var d=document.documentElement;if(d.dataset.page!=="top"||matchMedia("(prefers-reduced-motion: reduce)").matches)return;d.dataset.intro="pending";setTimeout(function(){d.dataset.intro="done"},${INTRO_FALLBACK_MS})})()`;

/** Lets the held copy in. Once done, it stays done. */
export function finishIntro(): void {
  const root = document.documentElement;
  if (root.dataset.intro === "pending") root.dataset.intro = "done";
}
