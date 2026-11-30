import { ImageResponse } from "next/og";
import { createElement } from "react";
import { SITE } from "@/lib/site";
import { CARDS, SocialCard } from "./card";
import type { CardKind } from "./card";
import { loadCardFonts } from "./fonts";
import { IconMark } from "./mark";

export { CARDS };
export type { CardKind };

/** What a screen reader hears in place of the card. */
export const CARD_ALT = `The ${SITE.name} logo, a red padlock, above the headline "${SITE.headline}" and the address ${SITE.domain}.`;

/** The share card for one destination, as a PNG. */
export async function cardImage(kind: CardKind): Promise<ImageResponse> {
  return new ImageResponse(createElement(SocialCard, { kind }), { ...CARDS[kind], fonts: await loadCardFonts() });
}

/** The home-screen icon. iOS rounds the corners itself, so the plate is square. */
export function appIcon(size: number): ImageResponse {
  return new ImageResponse(createElement(IconMark, { size }), { width: size, height: size });
}
