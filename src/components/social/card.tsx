import { SITE } from "@/lib/site";
import { CardMark } from "./mark";
import { INK } from "./palette";

/**
 * One card per place a link gets pasted. Open Graph's 1.91:1 is what Facebook,
 * LinkedIn, Slack and Discord crop to; X draws its large card at 16:9; a square
 * is what WhatsApp, iMessage and Telegram fall back to when the preview is small.
 */
export const CARDS = {
  "open-graph": { width: 1200, height: 630 },
  x: { width: 1200, height: 675 },
  square: { width: 1200, height: 1200 },
} as const;

export type CardKind = keyof typeof CARDS;

// The lanes and the headline were laid out on the 630-pixel card.
const DESIGN_HEIGHT = CARDS["open-graph"].height;
// The mark, and the letters set beside it in the horizontal logo's proportions.
const MARK = 64;
const WORD_GAP = 12;
const WORD_SIZE = 40;

// The same stripes of marking paint the claim map draws down its gutter: one
// lane per holder, each as long as the claim it stands for.
const LANES = [
  { color: INK.dispatcher, top: 0, bottom: 0 },
  { color: INK.backend, top: 250, bottom: 150 },
  { color: INK.frontend, top: 410, bottom: 0 },
  { color: INK.you, top: 64, bottom: 330 },
] as const;

// A refusal exactly as alock prints it, since that reply is the product.
const SESSION = [
  { text: "REFUSED, do not write here", color: INK.alarm, weight: 600 },
  { text: "HELD  lib/billing/**  by backend  since 2026-09-09T21:04:11Z", color: INK.warn, weight: 600 },
  { text: "      intent: rewriting the invoices", color: INK.soft, weight: 600 },
] as const;

function Lanes({ scale }: { scale: number }) {
  return (
    <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, display: "flex" }}>
      {LANES.map((lane, index) => (
        <div
          key={lane.color}
          style={{
            position: "absolute",
            left: index * 18,
            top: lane.top * scale,
            bottom: lane.bottom * scale,
            width: 10,
            background: lane.color,
            borderTopLeftRadius: lane.top ? 5 : 0,
            borderTopRightRadius: lane.top ? 5 : 0,
            borderBottomLeftRadius: lane.bottom ? 5 : 0,
            borderBottomRightRadius: lane.bottom ? 5 : 0,
          }}
        />
      ))}
    </div>
  );
}

function Terminal() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        background: INK.well,
        border: `2px solid ${INK.hairline}`,
        borderRadius: 14,
        padding: "26px 32px",
        fontFamily: "Overpass Mono",
        fontWeight: 600,
        fontSize: 23,
        lineHeight: 1.62,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", color: INK.ink }}>
        <div style={{ display: "flex", whiteSpace: "pre" }}>
          <span style={{ color: INK.soft }}>$ </span>
          <span>alock acquire lib/billing/tax.rb</span>
        </div>
        <span style={{ color: INK.alarm, fontSize: 20 }}>exit 1</span>
      </div>
      {SESSION.map((line) => (
        <div key={line.text} style={{ display: "flex", whiteSpace: "pre", color: line.color, fontWeight: line.weight }}>
          {line.text}
        </div>
      ))}
    </div>
  );
}

/** A share card at the size `kind` names; the square one lets its headline wrap. */
export function SocialCard({ kind }: { kind: CardKind }) {
  const { height } = CARDS[kind];
  const square = kind === "square";

  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: "52px 64px 52px 118px",
        background: INK.ground,
        color: INK.ink,
        fontFamily: "Cairo",
      }}
    >
      <Lanes scale={height / DESIGN_HEIGHT} />

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <CardMark size={MARK} />
          <span
            style={{
              marginLeft: WORD_GAP,
              fontFamily: "Barlow Condensed",
              fontWeight: 600,
              fontSize: WORD_SIZE,
            }}
          >
            {SITE.name}
          </span>
        </div>
        <span style={{ fontSize: 24, color: INK.soft }}>Advisory locks for coding agents</span>
      </div>

      <div
        style={{
          display: "flex",
          fontFamily: "Barlow Condensed",
          fontWeight: 600,
          // The wide cards keep the headline on one line; the square has room to wrap it.
          fontSize: square ? 190 : 96,
          lineHeight: square ? 0.95 : 1,
          whiteSpace: square ? "normal" : "nowrap",
          // Brand red, as the headline is on the page.
          color: INK.brand,
        }}
      >
        {SITE.headline}
      </div>

      <Terminal />

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 24 }}>
        <div style={{ display: "flex", fontFamily: "Overpass Mono", fontWeight: 600, whiteSpace: "pre" }}>
          <span style={{ color: INK.accent }}>$ </span>
          <span>gem install agent-lock</span>
        </div>
        <span style={{ color: INK.soft }}>Built for OpenLanes, usable by anything</span>
      </div>
    </div>
  );
}
