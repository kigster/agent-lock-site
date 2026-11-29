import { SITE } from "@/lib/site";

/** The dataLayer event a GTM trigger listens for to send a GA4 page_view. */
export const VIRTUAL_PAGE_VIEW = "virtual_page_view";

/** The anchor at the top of the page; picking it counts as a view of "/". */
const TOP = "#top";

export type VirtualPageView = {
  event: typeof VIRTUAL_PAGE_VIEW;
  page_path: string;
  page_location: string;
  page_title: string;
};

/**
 * The page view a section pick reports. GA4 derives its Page path from
 * page_location and drops the #fragment, which would fold every section into
 * "/". So the location names the section as a path (`#machines` becomes
 * `https://agent-lock.dev/machines`), and page_path carries the same path for
 * GTM variables that want it on its own.
 *
 * @param hash the section's anchor, such as `#machines`
 * @param origin the page's origin, such as `https://agent-lock.dev`
 * @param heading the section's heading, or null for the top of the page
 * @returns the object to push onto `window.dataLayer`
 */
export function virtualPageView(hash: string, origin: string, heading: string | null): VirtualPageView {
  const section = hash.replace(/^#/, "");
  const path = !section || hash === TOP ? "/" : `/${section}`;

  return {
    event: VIRTUAL_PAGE_VIEW,
    page_path: path,
    page_location: `${origin}${path}`,
    page_title: path === "/" || !heading?.trim() ? SITE.title : `${heading.trim()} · ${SITE.name}`,
  };
}
