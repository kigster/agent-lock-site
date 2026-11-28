import { SITE } from "@/lib/site";
import { CardMark } from "./mark";
import { INK } from "./palette";

export const CARD_SIZE = { width: 1200, height: 630 } as const;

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

function Lanes() {
  return (
    <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, display: "flex" }}>
      {LANES.map((lane, index) => (
        <div
          key={lane.color}
          style={{
            position: "absolute",
            left: index * 18,
            top: lane.top,
            bottom: lane.bottom,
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

/** The 1200 by 630 card that Open Graph and Twitter previews both show. */
export function SocialCard() {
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
      <Lanes />

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 34, fontWeight: 600 }}>
          <CardMark size={52} />
          <span style={{ marginLeft: 18 }}>{SITE.name}</span>
        </div>
        <span style={{ fontSize: 24, color: INK.soft }}>Advisory locks for coding agents</span>
      </div>

      <div
        style={{
          display: "flex",
          fontFamily: "Barlow Condensed",
          fontWeight: 600,
          fontSize: 140,
          lineHeight: 1,
          whiteSpace: "nowrap",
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
