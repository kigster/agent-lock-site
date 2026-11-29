# Design system

What the agent-lock site is drawn with: where things live and how to change them.

## Layers

```mermaid
flowchart LR
  P[palette.ts: raw swatches] --> C[colors.ts: semantic tokens]
  C --> G[css.ts: tokensCss]
  T[type.ts, shape.ts] --> G
  G --> S[src/styles/tokens.css]
  S --> U[Tailwind utilities]
  U --> E[src/components/ui: elements]
  E --> X[sections, the demo]
  C --> O[social card, theme-color, manifest]
```

| Layer | Lives in | Holds |
| --- | --- | --- |
| Foundations | `src/lib/design` | Palette, colour tokens, type scale, radii, widths, the contrast audit |
| Generated CSS | `src/styles/tokens.css` | The same tokens as custom properties and a Tailwind `@theme` |
| Base styles | `src/app/globals.css` | Bare elements, links, terminal line colours, the star field |
| Elements | `src/components/ui` | `Button`, `TextLink`, `C`, `Container`, `Panel`, `DataTable`, `RuledList`, `CopyButton` |
| Components | `src/components/code`, `claim-map` | Code frames, transcripts, the hero demo |
| Patterns | `src/components/layout`, `sections` | `Section`, the header and footer, one file per page section |

## Colour

- Two tiers. A swatch in `palette.ts` is a raw hex value, written once. A token in `colors.ts` names a job and points at one swatch per theme. Components use tokens only.
- The site opens in the dark theme. A reader's switch to light is kept in `localStorage` (`theme`) and applied before first paint.
- Light theme: a cream ground `#fbf8ee`, ink `#202020`, and the bar in ceramic `#e8e3d6` at 30%, over a blur. Dark theme: ground `#060606`, almost black, ink `#f0f0f0`, the bar at 85%.
- The machine boxes in the animation are `node`: light grey `#f4f4f4` with a 0 10px 20px shadow at 50% on the light page, `#101010` with none on the dark one.
- In the light theme the header's lock mark sits on a 5px dark shadow at 70%. The letters beside it, and the footer's logo, cast none.
- Red is the brand: the mark, structural rules, outline panels, step numerals, refusals.
- Mustard is for what a visitor can act on and what is theirs: links, the focus ring, the selection, the cursor, their claims in the demo.
- Code wells are dark in both themes. The `asphalt` class re-resolves every token in the dark scheme inside one.

## Type

- Cairo at 400 for body text, Barlow Condensed at 600 for every heading, Overpass Mono for code. All three are bundled from `@fontsource`.
- Nine sizes, named for their use: `text-display`, `text-headline`, `text-numeral`, `text-title`, `text-lede`, `text-body`, `text-note`, `text-code`, `text-micro`.

## Shape and motion

- Radii: `rounded-control`, `rounded-link`, `rounded-panel`, `rounded-stage`.
- Widths: `max-w-page` for the page. Headings and paragraphs run the content's full width and wrap only where it ends. `max-w-measure` is left for the hero's install command, so its Copy button stays beside the command.
- A link that leaves the site opens in a new tab. `linkTarget` in `src/lib/site.ts` decides, and `TextLink`, `Button` and the footer all ask it.
- A link shows a rounded box, a brighter yellow and a halo under the pointer, and none of them at rest. `TextLink prominent` is the larger size, for a link that is the next thing to do.
- Picking a section from the navigation does not scroll. `SectionLink` fades the page out over 250ms, jumps, and fades it in over 350ms; the durations are `SECTION_FADE` in `src/lib/design/motion.ts`. Under `prefers-reduced-motion` it only jumps.
- Three things move by themselves: the terminal cursor, a band of shadow crossing the red headline, and in the dark theme a faint field of stars behind the page. All stop under `prefers-reduced-motion`. The stars are not drawn in the light theme.
- The headline has a soft edge: its letters grown by 0.5px, blurred by 3px, at 90% strength, black on the light page and the ink colour on the dark one. It is an SVG filter in the hero, because a `text-shadow` paints over text that is filled by a clipped background.

## Changing things

- **A token.** Edit `src/lib/design`, then run `just tokens` to regenerate `src/styles/tokens.css`. `just test` fails when the two disagree.
- **A new colour.** Add a swatch to `palette.ts` and point a token at it. A swatch no token uses fails the tests, and so does text below 4.5 to 1 on any surface it can sit on.
- **A new element.** Add it to `src/components/ui` and export it from `index.ts`.
- **The favicon.** `src/app/icon.svg` is a static file. A test fails when its colours are not the brand tokens.

## Rules, and what enforces them

| Rule | Enforced by |
| --- | --- |
| A colour comes from a token | ESLint `design/tokens-only` rejects a hex value in a component |
| A text size comes from the scale | ESLint rejects an arbitrary `text-[...]` |
| A corner comes from the four radii | ESLint rejects `rounded`, `rounded-lg` and arbitrary radii |
| Text reaches 4.5 to 1, the brand mark 3 to 1 | `tests/unit/design/contrast.test.ts`, in both themes |
| The stylesheet matches the tokens | `tests/unit/design/css.test.ts`, a file snapshot |

## Ownership

The repository owner approves a new token or element. Propose one in a pull request.

## Gaps

- There is no Figma library and no rendered reference page. The code is the only source.
- The palette is the site's own. It does not share OpenLanes' colours.
