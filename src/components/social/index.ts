import { ImageResponse } from "next/og";
import { createElement } from "react";
import { SITE } from "@/lib/site";
import { CARD_SIZE, SocialCard } from "./card";
import { CARD_FONTS } from "./fonts";
import { CardMark } from "./mark";

export { CARD_SIZE };

/** What a screen reader hears in place of the card. */
export const CARD_ALT = `${SITE.name}: Claim before you write. An alock refusal naming who holds lib/billing, since when, and why.`;

/** The share card, as the PNG that Open Graph and Twitter both link to. */
export function cardImage(): ImageResponse {
  return new ImageResponse(createElement(SocialCard), { ...CARD_SIZE, fonts: [...CARD_FONTS] });
}

/** The home-screen icon. iOS rounds the corners itself, so the plate is square. */
export function appIcon(size: number): ImageResponse {
  return new ImageResponse(createElement(CardMark, { size, radius: 0 }), { width: size, height: size });
}
