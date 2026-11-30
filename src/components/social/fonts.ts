import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { CARD_FONT_FILES } from "./font-files";

export interface CardFont {
  name: string;
  data: Buffer;
  style: "normal";
  weight: 400 | 600;
}

let loading: Promise<CardFont[]> | undefined;

/**
 * The site's three families, in the weights the cards draw with. Read on the
 * first call, never at import: every page imports this module for its share
 * card metadata, and a read at import time took the page down with it when a
 * Vercel function could not find the files (crawlers got a 500, and no card).
 *
 * @returns the fonts, ready for ImageResponse
 */
export function loadCardFonts(): Promise<CardFont[]> {
  loading ??= Promise.all(
    CARD_FONT_FILES.map(async ({ name, weight, path }) => ({
      name,
      weight,
      style: "normal" as const,
      data: await readFile(join(process.cwd(), path)),
    })),
  ).catch((error: unknown) => {
    // Let the next request try again rather than keep the failure forever.
    loading = undefined;
    throw error;
  });
  return loading;
}
