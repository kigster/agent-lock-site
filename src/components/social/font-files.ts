// Satori reads ttf, otf and woff, never woff2, so the cards load the static
// woff files that ship beside the woff2 ones the page uses. This module imports
// nothing, so `next.config.ts` can read the same list to trace the files into
// the Vercel functions that draw the cards.

/** Each font a card draws with, and where its file lives, from the project root. */
export const CARD_FONT_FILES = [
  { name: "Barlow Condensed", weight: 600, path: "node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-600-normal.woff" },
  { name: "Cairo", weight: 400, path: "node_modules/@fontsource/cairo/files/cairo-latin-400-normal.woff" },
  { name: "Cairo", weight: 600, path: "node_modules/@fontsource/cairo/files/cairo-latin-600-normal.woff" },
  { name: "Overpass Mono", weight: 400, path: "node_modules/@fontsource/overpass-mono/files/overpass-mono-latin-400-normal.woff" },
  { name: "Overpass Mono", weight: 600, path: "node_modules/@fontsource/overpass-mono/files/overpass-mono-latin-600-normal.woff" },
] as const;
