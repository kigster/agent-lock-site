/** The colours a mark is drawn in: CSS variables on the page, hex in an image. */
export interface MarkColors {
  /** The red plate, and the keyhole drawn on the lock body. */
  plate: string;
  /** The shackle and the lock body. */
  body: string;
  /** The agent standing in the keyhole. */
  agent: string;
}

/**
 * The square mark from `public/logo-svg/agent-lock-square-on-*.svg`, the one
 * drawing the header, the share cards and the home-screen icon all use. It is
 * a whole <svg> rather than a fragment because the card renderer cannot reach
 * into a component nested inside one.
 *
 * @param size the edge of the square, in pixels
 * @param colors what to fill each part with
 * @param bleed true for an app icon: the plate fills the square, unrounded,
 *   because iOS rounds the corners itself
 */
export function LockMark({
  size,
  colors,
  bleed = false,
  className,
}: {
  size: number;
  colors: MarkColors;
  bleed?: boolean;
  className?: string;
}) {
  const plate = bleed ? { x: 0, y: 0, width: 256, height: 256, rx: 0 } : { x: 8, y: 8, width: 240, height: 240, rx: 48 };

  return (
    <svg width={size} height={size} viewBox="0 0 256 256" aria-hidden="true" focusable="false" className={className}>
      <rect {...plate} fill={colors.plate} />
      <path d="M87 112V82a41 41 0 0 1 82 0v30" fill="none" stroke={colors.body} strokeWidth="20" strokeLinecap="round" />
      <rect x="52" y="106" width="152" height="112" rx="24" fill={colors.body} />
      <path d="M128 145V133" fill="none" stroke={colors.plate} strokeWidth="10" strokeLinecap="round" />
      <path d="M103 153a30 30 0 0 1 50 0" fill="none" stroke={colors.plate} strokeWidth="10" strokeLinecap="round" />
      <path d="M82 178a28 28 0 0 1 20-20" fill="none" stroke={colors.plate} strokeWidth="10" strokeLinecap="round" />
      <path d="M174 178a28 28 0 0 0-20-20" fill="none" stroke={colors.plate} strokeWidth="10" strokeLinecap="round" />
      <circle cx="128" cy="132" r="10" fill={colors.plate} />
      <circle cx="80" cy="184" r="11" fill={colors.plate} />
      <circle cx="176" cy="184" r="11" fill={colors.plate} />
      <path d="M128 151c-10 0-18 8-18 18 0 6 3 11 8 15v15h20v-15c5-4 8-9 8-15 0-10-8-18-18-18z" fill={colors.agent} />
    </svg>
  );
}
