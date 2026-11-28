import type { ComponentProps } from "react";

const SURFACES = {
  // Dark in both themes: `asphalt` re-resolves every colour token inside it.
  well: "asphalt border border-hairline bg-well text-ink",
  plate: "border border-hairline bg-plate",
  outline: "border-2 border-brand",
} as const;

export type Surface = keyof typeof SURFACES;

type PanelProps = ComponentProps<"div"> & {
  surface: Surface;
  /** A panel that carries a caption is a figure. */
  as?: "div" | "figure";
};

/**
 * A bordered box. `well` holds code and terminals, `plate` is a raised surface
 * of the page, and `outline` marks the one thing a diagram is about.
 */
export function Panel({ surface, as: Tag = "div", className = "", ...rest }: PanelProps) {
  return <Tag {...rest} className={`rounded-panel ${SURFACES[surface]} ${className}`} />;
}
