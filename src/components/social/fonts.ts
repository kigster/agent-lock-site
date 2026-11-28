import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Satori reads ttf, otf and woff, never woff2, so the cards load the static
// woff files that ship beside the woff2 ones the page uses.
function font(packageName: string, file: string): Promise<Buffer> {
  return readFile(join(process.cwd(), "node_modules/@fontsource", packageName, "files", file));
}

const [condensed, sans, sansBold, mono, monoBold] = await Promise.all([
  font("barlow-condensed", "barlow-condensed-latin-600-normal.woff"),
  font("overpass", "overpass-latin-400-normal.woff"),
  font("overpass", "overpass-latin-600-normal.woff"),
  font("overpass-mono", "overpass-mono-latin-400-normal.woff"),
  font("overpass-mono", "overpass-mono-latin-600-normal.woff"),
]);

/** The site's three families, in the weights the cards draw with. */
export const CARD_FONTS = [
  { name: "Barlow Condensed", data: condensed, style: "normal", weight: 600 },
  { name: "Overpass", data: sans, style: "normal", weight: 400 },
  { name: "Overpass", data: sansBold, style: "normal", weight: 600 },
  { name: "Overpass Mono", data: mono, style: "normal", weight: 400 },
  { name: "Overpass Mono", data: monoBold, style: "normal", weight: 600 },
] as const;
