import { CARD_ALT, CARDS, cardImage } from "@/components/social";
import type { CardKind } from "@/components/social";

// The wide card comes first: Facebook, LinkedIn and Slack take the first
// og:image they find. Apps that show a small square preview pick the square.
const KINDS = ["open-graph", "square"] as const satisfies readonly CardKind[];

export function generateImageMetadata() {
  return KINDS.map((id) => ({ id, alt: CARD_ALT, size: CARDS[id], contentType: "image/png" }));
}

export default async function Image({ id }: { id: Promise<string | number> }) {
  const kind = await id;
  return cardImage(KINDS.find((known) => known === kind) ?? "open-graph");
}
