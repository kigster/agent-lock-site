import type { ComponentProps } from "react";
import { linkTarget } from "@/lib/site";

const SIZES = {
  sm: "px-2.5 py-1 text-code",
  md: "px-3 py-1.5 text-note",
  // As tall as an md button (38px), so the bar's buttons line up.
  icon: "grid size-9.5 place-items-center",
} as const;

export type ButtonSize = keyof typeof SIZES;

type Shared = {
  size?: ButtonSize;
  /** Set a label that is a version, a path or a command in the mono face. */
  mono?: boolean;
};

type AsLink = Shared & { href: string } & Omit<ComponentProps<"a">, "href">;
type AsButton = Shared & { href?: undefined } & ComponentProps<"button">;

/**
 * The one button the site has: an outline that brightens on hover. Given an
 * `href` it is a link, since a control that navigates has to be one, and a
 * link that leaves the site opens in a new tab.
 */
export function Button({ size = "md", mono = false, className = "", ...rest }: AsLink | AsButton) {
  const classes = `shrink-0 cursor-pointer rounded-control border border-hairline text-soft transition-colors hover:border-soft hover:text-ink ${
    mono ? "font-mono" : "font-sans"
  } ${SIZES[size]} ${className}`;

  if (rest.href !== undefined) return <a {...linkTarget(rest.href)} {...rest} className={classes} />;
  return <button type="button" {...rest} className={classes} />;
}
