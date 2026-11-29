import { LockMark } from "@/components/brand";

// The page draws the mark from its tokens, so it can never drift from them.
const PAGE_COLORS = { plate: "var(--brand)", body: "var(--on-brand)", agent: "var(--accent)" } as const;

const HEIGHT = 36;

/** The square mark alone, for narrow screens. `brand-mark` gives it the light theme's shadow. */
export function SquareLogo({ size = HEIGHT, className = "" }: { size?: number; className?: string }) {
  return <LockMark size={size} colors={PAGE_COLORS} className={`brand-mark ${className}`} />;
}

// The horizontal file's geometry, in its 700 x 160 viewBox: the mark is 152
// units square, 4 down; the letters start at x 174, on a baseline at y 108,
// set 76 high.
// The file is 700 wide, with room to spare after the word, which ends near
// x 460. The drawing stops there, so whatever follows the logo (the next word
// in a sentence, the bar's first link) is measured from the word itself.
const VIEW = { wordEnd: 460, height: 160, mark: 152, top: 4, lettersX: 174, baseline: 108, fontSize: 76 } as const;

/** @returns the logo height whose letters are set at `fontSize` px, so it can sit in a line of text that size */
export function logoHeightFor(fontSize: number): number {
  return (fontSize * VIEW.height) / VIEW.fontSize;
}

/**
 * `public/logo-svg/agent-lock-horizontal-on-*.svg`, drawn inline rather than
 * through an <img>: an SVG loaded as an image cannot see the page's bundled
 * fonts, so the letters would fall back to Arial Narrow. Inline, they are set
 * in Barlow Condensed and take their colour from the theme, which is the only
 * thing the on-light and on-dark files differ in.
 *
 * The mark and the letters are two drawings placed exactly where the file has
 * them, so the light theme's shadow falls behind the mark and not the letters.
 *
 * `inline` sets it in a line of text: the letters' baseline sits on the
 * line's, so the logo reads as the sentence's first word.
 */
export function HorizontalLogo({
  height = HEIGHT,
  inline = false,
  className = "",
}: {
  height?: number;
  inline?: boolean;
  className?: string;
}) {
  const scale = height / VIEW.height;
  const below = (VIEW.height - VIEW.baseline) * scale;
  const right = VIEW.wordEnd;

  return (
    <span
      className={`items-start ${inline ? "inline-flex" : ""} ${className}`}
      style={{ height, verticalAlign: inline ? -below : undefined }}
    >
      <span className="shrink-0" style={{ marginTop: VIEW.top * scale }}>
        <SquareLogo size={VIEW.mark * scale} className="block" />
      </span>
      <svg
        width={(right - VIEW.lettersX) * scale}
        height={height}
        viewBox={`${VIEW.lettersX} 0 ${right - VIEW.lettersX} ${VIEW.height}`}
        aria-hidden="true"
        focusable="false"
        style={{ marginLeft: (VIEW.lettersX - VIEW.mark) * scale }}
      >
        <text
          x={VIEW.lettersX}
          y={VIEW.baseline}
          fill="var(--wordmark)"
          fontFamily="var(--font-condensed)"
          fontSize={VIEW.fontSize}
          fontWeight="600"
          letterSpacing="-1.5"
        >
          agent-lock
        </text>
      </svg>
    </span>
  );
}
