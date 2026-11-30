import { CARD_ALT, CARDS, cardImage } from "@/components/social";

export const alt = CARD_ALT;
export const size = CARDS.x;
export const contentType = "image/png";

/** X's large card, at its own 16:9. */
export default async function Image() {
  return cardImage("x");
}
