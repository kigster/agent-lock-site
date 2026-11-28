import { CARD_ALT, cardImage } from "@/components/social";

export const alt = CARD_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return cardImage();
}
