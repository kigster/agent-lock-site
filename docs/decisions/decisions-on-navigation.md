# Decisions on navigation

## Decisions

- **One section per page.** `/` shows the hero alone; each nav item shows its section alone. The footer follows in both cases. No scrolling into other sections.
- **Paths, not hashes.** Each section lives at `/<id>` (`/install`, `/how-it-works`).
  - Every path is its own static route (`src/app/<id>/page.tsx`) serving the same page, with its own title and canonical URL. A unit test keeps the folders and `SECTIONS` in step.
  - No params are read, so Cache Components prerenders every page and any other path is a real 404.
  - A pick from the bar swaps the section in place (fade out, swap, fade in) and pushes the path; Back and Forward follow it. Nothing loads.
  - A script before first paint sets `data-page` on `<html>` from the path, and a generated stylesheet hides the other sections. Without the script the page reads as one long scroll.
  - Old links (`/#install`) are sent on to `/install` with `location.replace`.
- **Nine sections.** The lock document and the Commands table got their own pages; Discussion is the last.
- **The bar keeps seven items.** Lock document, Ruby API and Commands sit in a "Details" dropdown. The phone menu lists all nine, the three under a "Details" heading.
- **The bar never wraps.** Items keep to one line; between 1024px and 1280px their gaps narrow and the version badge steps aside.
- **Discussion is giscus**, as on makeabox.io: a GitHub Discussions thread in `kigster/agent-lock`, category General, one discussion titled `agent-lock: discussion` (`mapping: specific`, `strict`). Its script loads after hydration and its iframe lazily; it follows the site's theme (`dark_protanopia` / `light`) without reloading. Cypress stubs `giscus.app`.

```mermaid
flowchart LR
  A["/ or /&lt;id&gt; loads"] --> B["script sets data-page"]
  B --> C["CSS hides other sections"]
  D["bar pick"] --> E["fade, pushState, set data-page"]
  F["Back / Forward"] --> G["popstate sets data-page"]
```
