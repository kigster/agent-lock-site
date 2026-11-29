import type { CSSProperties } from "react";
import { MACHINES, SCOPE, edgeKey, glyphsOn } from "@/lib/machines";
import type {
  Badge,
  Box,
  EdgeKey,
  Layout,
  Machine,
  NodeId,
  Scene,
  Step,
} from "@/lib/machines";

const PAD = 16;

const ARROWHEADS = {
  go: "var(--go)",
  alarm: "var(--alarm)",
  neutral: "var(--ink)",
  soft: "var(--soft)",
} as const;

function BadgeView({ box, badge }: { box: Box; badge: Badge | null }) {
  const y = box.y + box.height - 50;
  const width = box.width - PAD * 2;

  return (
    <g
      className={badge ? `tone-${badge.tone}` : "text-soft"}
      data-badge={badge?.text ?? "none"}
    >
      <rect
        x={box.x + PAD}
        y={y}
        width={width}
        height={30}
        rx={6}
        fill="none"
        stroke="currentColor"
        strokeWidth={badge ? 1.6 : 1}
        strokeDasharray={badge ? undefined : "4 4"}
        opacity={badge ? 1 : 0.6}
      />
      <text
        x={box.x + box.width / 2}
        y={y + 20}
        textAnchor="middle"
        fill="currentColor"
        className="font-mono"
        fontSize={13}
        fontWeight={badge ? 700 : 600}
      >
        {badge?.text ?? "no lock"}
      </text>
    </g>
  );
}

function MachineBox({
  machine,
  box,
  badge,
  shadow,
}: {
  machine: Machine;
  box: Box;
  badge: Badge | null;
  shadow: string;
}) {
  const x = box.x + PAD;

  return (
    <g data-node={machine.id}>
      <title>{`${machine.name}, ${machine.kind}: ${machine.host}`}</title>
      <rect
        {...box}
        rx={10}
        fill="var(--node)"
        stroke="var(--hairline)"
        strokeWidth={1.5}
        filter={`url(#${shadow})`}
      />
      <text
        x={x}
        y={box.y + 26}
        fill="var(--soft)"
        fontSize={12}
        fontWeight={700}
        letterSpacing="0.08em"
      >
        {`${machine.name} · ${machine.kind}`.toUpperCase()}
      </text>
      <text
        x={x}
        y={box.y + 52}
        fill="var(--ink)"
        className="font-mono"
        fontSize={15}
        fontWeight={700}
      >
        {machine.host}
      </text>
      <text
        x={x}
        y={box.y + 76}
        fill="var(--soft)"
        className="font-mono"
        fontSize={13}
      >
        {`${machine.path} on main`}
      </text>
      <text x={x} y={box.y + 100} fill="var(--ink)" fontSize={14}>
        {machine.runner}
      </text>
      <BadgeView box={box} badge={badge} />
    </g>
  );
}

function RedisBox({
  box,
  holder,
  shadow,
}: {
  box: Box;
  holder: Scene["holder"];
  shadow: string;
}) {
  const middle = box.x + box.width / 2;

  return (
    <g data-node="redis" data-holder={holder ?? "none"}>
      <title>One Redis, shared by both machines</title>
      <rect
        {...box}
        rx={10}
        fill="var(--node)"
        stroke="var(--brand)"
        strokeWidth={2}
        filter={`url(#${shadow})`}
      />
      <text
        x={middle}
        y={box.y + 26}
        textAnchor="middle"
        fill="var(--ink)"
        fontSize={13}
        fontWeight={700}
        letterSpacing="0.08em"
      >
        ONE REDIS
      </text>
      <text
        x={middle}
        y={box.y + 46}
        textAnchor="middle"
        fill="var(--soft)"
        className="font-mono"
        fontSize={12}
      >
        acme/shop
      </text>
      {holder ? (
        <g className="tone-go">
          <text
            x={middle}
            y={box.y + 70}
            textAnchor="middle"
            fill="currentColor"
            className="font-mono"
            fontSize={13}
            fontWeight={700}
          >
            {SCOPE}
          </text>
          <text
            x={middle}
            y={box.y + 90}
            textAnchor="middle"
            fill="currentColor"
            className="font-mono"
            fontSize={13}
          >
            {holder}
          </text>
        </g>
      ) : (
        <text
          x={middle}
          y={box.y + 78}
          textAnchor="middle"
          fill="var(--soft)"
          className="font-mono"
          fontSize={13}
        >
          no locks
        </text>
      )}
    </g>
  );
}

function Packet({ step, layout }: { step: Step; layout: Layout }) {
  const travel = layout.edges[edgeKey(step.from, step.to)]?.travel;
  if (!travel) return null;
  const style = {
    "--x1": `${travel.from.x}px`,
    "--y1": `${travel.from.y}px`,
    "--x2": `${travel.to.x}px`,
    "--y2": `${travel.to.y}px`,
  } as CSSProperties;

  // Keyed by step, so every step starts its packet from the beginning.
  return (
    <circle
      key={step.number}
      r={6}
      className={`packet tone-${step.tone}`}
      fill="currentColor"
      style={style}
    />
  );
}

function parse(key: EdgeKey): [NodeId, NodeId] {
  return key.split(">") as [NodeId, NodeId];
}

/**
 * Machine 1, Redis and Machine 2, with an arrow for every way a step travels.
 * Playing, only the current step's arrow is lit and numbered. Still, every
 * arrow carries the numbers of all the steps that use it.
 */
export function FlowGraph({
  layout,
  step,
  still,
  name,
  className = "",
}: {
  layout: Layout;
  step: Step;
  still: boolean;
  name: string;
  className?: string;
}) {
  // A marker paints with its own ancestors' colours, not the arrow's, so each
  // colour an arrow can take gets an arrowhead of its own.
  const marker = (tone: string) => `arrow-${name}-${tone}`;
  const current = edgeKey(step.from, step.to);
  const scene = still ? null : step.scene;
  // One drawing per layout is on the page, so the id carries the layout's name.
  const shadow = `node-shadow-${name}`;

  return (
    <svg
      viewBox={`0 0 ${layout.viewBox.width} ${layout.viewBox.height}`}
      // Visible overflow, so the boxes' shadows spill past the drawing's edge instead of being cut along it.
      className={`h-auto w-full overflow-visible ${className}`}
      role="img"
      aria-label="Machine 1 and Machine 2, each with its own clone of acme/shop at its own path, share one Redis."
      data-layout={name}
    >
      <defs>
        {/* The boxes' shadow, as box-shadow: 0 10px 20px at 50%. A CSS drop-shadow on an SVG shape gets
            a tight filter region that clips one side; this one leaves room all round. Its colour is
            transparent in the dark theme (.flow-shadow in globals.css). */}
        <filter
          id={shadow}
          x="-25%"
          y="-25%"
          width="150%"
          height="170%"
          colorInterpolationFilters="sRGB"
        >
          <feDropShadow
            dx="0"
            dy="10"
            stdDeviation="10"
            className="flow-shadow"
          />
        </filter>
        {Object.entries(ARROWHEADS).map(([tone, fill]) => (
          <marker
            key={tone}
            id={marker(tone)}
            viewBox="0 0 10 10"
            refX={9}
            refY={5}
            markerWidth={7}
            markerHeight={7}
            orient="auto-start-reverse"
          >
            <path d="M0,0 L10,5 L0,10 z" fill={fill} />
          </marker>
        ))}
      </defs>

      {(
        Object.entries(layout.edges) as [
          EdgeKey,
          NonNullable<Layout["edges"][EdgeKey]>,
        ][]
      ).map(([key, edge]) => {
        const lit = still || key === current;
        const [from, to] = parse(key);
        const tone = !still && lit ? step.tone : "soft";
        const loop = from === to;

        return (
          <g
            key={key}
            className={tone === "soft" ? "text-soft" : `tone-${tone}`}
            data-edge={key}
            data-lit={lit}
          >
            <path
              d={edge.d}
              fill="none"
              stroke="currentColor"
              strokeWidth={lit ? 2 : 1.2}
              opacity={lit ? 1 : 0.35}
              markerEnd={`url(#${marker(tone)})`}
              className={loop && lit && !still ? "waiting-loop" : undefined}
            />
            {lit ? (
              <text
                x={edge.label.x}
                y={edge.label.y}
                textAnchor={edge.label.anchor}
                fill="currentColor"
                fontSize={14}
                fontWeight={700}
                stroke="var(--plate)"
                strokeWidth={4}
                paintOrder="stroke"
              >
                {still ? glyphsOn(from, to) : `${step.glyph} ${step.label}`}
              </text>
            ) : null}
          </g>
        );
      })}

      <MachineBox
        machine={MACHINES.m1}
        box={layout.boxes.m1}
        badge={scene?.m1 ?? null}
        shadow={shadow}
      />
      <RedisBox
        box={layout.boxes.redis}
        holder={scene?.holder ?? null}
        shadow={shadow}
      />
      <MachineBox
        machine={MACHINES.m2}
        box={layout.boxes.m2}
        badge={scene?.m2 ?? null}
        shadow={shadow}
      />

      {still ? null : <Packet step={step} layout={layout} />}
    </svg>
  );
}
