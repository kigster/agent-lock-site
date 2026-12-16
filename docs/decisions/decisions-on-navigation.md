# Decisions on navigation

## Decisions

- **One section per page.** `/` shows the hero alone; each nav item shows its section alone. The footer follows in both cases. No scrolling into other sections.
- **Paths, not hashes.** Each section lives at `/<id>` (`/install`, `/how-it-works`).
  - Every path is its own static route (`src/app/<id>/page.tsx`) serving the same page, with its own title and canonical URL. A unit test keeps the folders and `SECTIONS` in step.
  - No params are read, so Cache Components prerenders every page and any other path is a real 404.
  - A pick from the bar swaps the section in place (fade out, swap, fade in) and pushes the path; Back and Forward follow it. Nothing loads.
  - A script before first paint sets `data-page` on `<html>` from the path, and a generated stylesheet hides the other sections. Without the script the page reads as one long scroll.
  - Old links (`/#install`) are sent on to `/install` with `location.replace`.
- **Ten sections.** The lock document, the Commands table and What's New in 5.0 got their own pages; Discussion is labelled "User Comments" and Install "Installation".
- **The bar keeps four items**, left-aligned 30px after the logo's word: How it works, Installation, User Comments, Details. The Details dropdown holds, in order: What's New in 5.0, Multiple Cooperating Nodes, Sub-Agents and their Parent Processes, CLI Commands, Ruby API, Peek into the Lock Document, OpenLanes - Software Factory that uses agent-lock. The phone menu lists all ten, those seven under a "Details" heading. The header logo's drawing stops at the end of the word, so the 30px is measured from the letters.
- **Demo opens a terminal recording.** A button on the right of the bar opens a modal over the whole window: dark in either theme at 95%, the title "Demo of Using alock in Terminal" 13% from the top, and `public/demos/alock-demo-01.gif` 7% under it, as large as the window allows in its own proportions, never past its native 1400px, framed by a 3px black border with 5px corners and a 10px black shadow at 90%. A large yellow X in the top right corner, glowing under the pointer, closes it; so does Escape. Focus opens on the title and returns to the button. The GIF loads only when the overlay opens.
- **The bar marks the page on show.** Its item takes the prose link's hover look (brighter mustard, a ring and a halo; one CSS rule for both) and a small mustard triangle under it. For a page behind Details, the Details button is marked, and the page's item inside the dropdown. The home page marks nothing. Links carry `aria-current="page"`, which follows picks, Back and Forward.
- **The bar's buttons share one height**, 38px: Demo, the version, GitHub, the theme switch and the menu.
- **The bar never wraps.** Items keep to one line; between 1024px and 1280px their gaps narrow and the version badge steps aside.
- **Discussion is giscus**, as on makeabox.io: a GitHub Discussions thread in `kigster/agent-lock`, category General, one discussion titled `agent-lock: discussion` (`mapping: specific`, `strict`). Its script loads after hydration and its iframe lazily; it follows the site's theme (`dark_protanopia` / `light`) without reloading. Cypress stubs `giscus.app`.

```mermaid
flowchart LR
  A["/ or /&lt;id&gt; loads"] --> B["script sets data-page"]
  B --> C["CSS hides other sections"]
  D["bar pick"] --> E["fade, pushState, set data-page"]
  F["Back / Forward"] --> G["popstate sets data-page"]
```
