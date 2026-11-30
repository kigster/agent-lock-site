import { SITE } from "@/lib/site";
import { CardMark } from "./mark";
import { INK } from "./palette";

/**
 * One card per place a link gets pasted. Open Graph's 1.91:1 is what Facebook,
 * LinkedIn, Slack, Discord, Mastodon and Bluesky crop to; X draws its large
 * card at 16:9; a square is what WhatsApp, iMessage and Telegram fall back to
 * when the preview is small.
 */
export const CARDS = {
  "open-graph": { width: 1200, height: 630 },
  x: { width: 1200, height: 675 },
  square: { width: 1200, height: 1200 },
} as const;

export type CardKind = keyof typeof CARDS;

/** The measures that differ between the wide cards and the square one. */
interface Scale {
  padding: number;
  band: number;
  mark: number;
  word: number;
  headline: number;
  tagline: number;
  footer: number;
}

const WIDE: Scale = { padding: 72, band: 14, mark: 112, word: 92, headline: 96, tagline: 34, footer: 28 };
const SQUARE: Scale = { padding: 96, band: 20, mark: 200, word: 150, headline: 156, tagline: 42, footer: 36 };

/** The mark, and the name set beside it in the horizontal logo's proportions. */
function Logo({ scale }: { scale: Scale }) {
  return (
    <div style={{ display: "flex", alignItems: "center" }}>
      <CardMark size={scale.mark} />
      <span
        style={{
          marginLeft: scale.mark * 0.22,
          fontFamily: "Barlow Condensed",
          fontWeight: 600,
          fontSize: scale.word,
          lineHeight: 1,
          color: INK.white,
        }}
      >
        {SITE.name}
      </span>
    </div>
  );
}

/** The install line on the left, the address on the right, under a red rule. */
function Footer({ scale }: { scale: Scale }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        paddingTop: scale.footer * 0.9,
        borderTop: `4px solid ${INK.red}`,
        fontSize: scale.footer,
      }}
    >
      <div style={{ display: "flex", fontFamily: "Overpass Mono", fontWeight: 600, whiteSpace: "pre" }}>
        <span style={{ color: INK.red }}>$ </span>
        <span style={{ color: INK.white }}>gem install {SITE.name}</span>
      </div>
      <span style={{ fontFamily: "Barlow Condensed", fontWeight: 600, fontSize: scale.footer * 1.2, color: INK.white }}>
        {SITE.domain}
      </span>
    </div>
  );
}

/** A share card at the size `kind` names: the logo, the headline in red, and where to get it. */
export function SocialCard({ kind }: { kind: CardKind }) {
  const square = kind === "square";
  const scale = square ? SQUARE : WIDE;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: scale.padding,
        background: INK.black,
        // The red band across the top edge, drawn as a border so it takes no layout.
        borderTop: `${scale.band}px solid ${INK.red}`,
        color: INK.white,
        fontFamily: "Cairo",
      }}
    >
      <Logo scale={scale} />

      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontFamily: "Barlow Condensed",
            fontWeight: 600,
            fontSize: scale.headline,
            lineHeight: 1,
            color: INK.red,
          }}
        >
          {/* The wide cards keep the headline on one line; the square stacks its two halves. */}
          {square ? (
            SITE.headlineLines.map((line, index) => (
              <span key={line}>{index < SITE.headlineLines.length - 1 ? `${line},` : line}</span>
            ))
          ) : (
            <span style={{ whiteSpace: "nowrap" }}>{SITE.headline}</span>
          )}
        </div>
        <span style={{ marginTop: scale.tagline * 0.5, fontSize: scale.tagline, lineHeight: 1.2, color: INK.white }}>
          Advisory locks for coding agents that share a checkout
        </span>
      </div>

      <Footer scale={scale} />
    </div>
  );
}
