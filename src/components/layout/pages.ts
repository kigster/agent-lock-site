import { finishIntro } from "@/components/headline";
import { SECTIONS } from "./sections";

/**
 * The page shows one section at a time, chosen by the address's path: `top`
 * (the hero) at `/`, or one of the sections the bar links to at `/<id>`. The
 * choice lives on <html> as `data-page`, and a stylesheet built from the same
 * list hides every other section. Without the script nothing is hidden, so the
 * page still reads as one long scroll.
 */
export const PAGES: readonly string[] = ["top", ...SECTIONS.map((section) => section.href.slice(1))];

/** @returns the page a path names, "top" for `/`, or null for a path that is not a page */
export function pageFor(path: string): string | null {
  const id = path.replace(/^\/+|\/+$/g, "");
  if (id === "") return "top";
  return PAGES.includes(id) ? id : null;
}

/** @returns the path a page lives at */
export function pathFor(page: string): string {
  return page === "top" ? "/" : `/${page}`;
}

/** @returns the page on show, as the boot script or the last pick set it, or null before either */
export function currentPage(): string | null {
  return document.documentElement.dataset.page ?? null;
}

/** Calls back whenever the page on show changes. @returns the call that stops it */
export function onPageChange(callback: () => void): () => void {
  const watch = new MutationObserver(callback);
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-page"] });
  return () => watch.disconnect();
}

/** Shows one page and hides the rest. Leaving the hero ends its opening, so nothing elsewhere waits on it. */
export function showPage(id: string): void {
  document.documentElement.dataset.page = id;
  if (id !== "top") finishIntro();
}

/**
 * Runs before first paint, so a visit to /install never flashes the hero
 * first. An address from before the pages had paths, /#install, is sent on to
 * /install, so links shared then still land. It loads the page again rather
 * than rewriting the address, because the router would put the old one back.
 */
export const CHOOSE_PAGE = `(function(){var p=${JSON.stringify(PAGES)},s=location.pathname.replace(/^\\/+|\\/+$/g,""),h=location.hash.slice(1);if(!s&&p.indexOf(h)>0)return location.replace("/"+h);document.documentElement.dataset.page=p.indexOf(s)>0?s:"top"})()`;

/**
 * Hides every section but the chosen page's. The one left starts right under
 * the bar, so its top rule would be a second line under the bar's own.
 */
export const PAGE_STYLES = `${PAGES.map((id) => `html[data-page="${id}"] main > section:not(#${id})`).join(",\n")} { display: none; }
html[data-page] main > section { border-top-width: 0; }`;
