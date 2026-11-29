import type { NodeId } from "./story";

export type Box = { x: number; y: number; width: number; height: number };
export type Point = { x: number; y: number };

export type Edge = {
  /** The arrow's path. */
  d: string;
  /** Where a packet starts and ends; a step that loops back on itself has none. */
  travel: { from: Point; to: Point } | null;
  label: Point & { anchor: "start" | "middle" | "end" };
};

export type EdgeKey = `${NodeId}>${NodeId}`;

export type Layout = {
  viewBox: { width: number; height: number };
  boxes: Record<NodeId, Box>;
  edges: Partial<Record<EdgeKey, Edge>>;
};

export function edgeKey(from: NodeId, to: NodeId): EdgeKey {
  return `${from}>${to}`;
}

function straight(from: Point, to: Point, label: Edge["label"]): Edge {
  return { d: `M${from.x},${from.y} L${to.x},${to.y}`, travel: { from, to }, label };
}

/** Side by side: Machine 1, Redis, Machine 2. Requests ride the upper rail, replies the lower. */
export const WIDE: Layout = {
  viewBox: { width: 960, height: 320 },
  boxes: {
    m1: { x: 8, y: 30, width: 272, height: 210 },
    redis: { x: 400, y: 75, width: 160, height: 120 },
    m2: { x: 680, y: 30, width: 272, height: 210 },
  },
  edges: {
    "m1>redis": straight({ x: 280, y: 112 }, { x: 400, y: 112 }, { x: 340, y: 100, anchor: "middle" }),
    "redis>m1": straight({ x: 400, y: 160 }, { x: 280, y: 160 }, { x: 340, y: 182, anchor: "middle" }),
    "m2>redis": straight({ x: 680, y: 112 }, { x: 560, y: 112 }, { x: 620, y: 100, anchor: "middle" }),
    "redis>m2": straight({ x: 560, y: 160 }, { x: 680, y: 160 }, { x: 620, y: 182, anchor: "middle" }),
    "m2>m2": {
      d: "M780,240 C780,300 852,300 852,244",
      travel: null,
      label: { x: 868, y: 292, anchor: "start" },
    },
  },
};

/** One above the other, for a phone. Requests ride the left rail, replies the right. */
export const TALL: Layout = {
  viewBox: { width: 400, height: 600 },
  boxes: {
    m1: { x: 8, y: 8, width: 320, height: 168 },
    redis: { x: 88, y: 248, width: 160, height: 104 },
    m2: { x: 8, y: 424, width: 320, height: 168 },
  },
  edges: {
    "m1>redis": straight({ x: 140, y: 176 }, { x: 140, y: 248 }, { x: 128, y: 216, anchor: "end" }),
    "redis>m1": straight({ x: 196, y: 248 }, { x: 196, y: 176 }, { x: 208, y: 216, anchor: "start" }),
    "m2>redis": straight({ x: 140, y: 424 }, { x: 140, y: 352 }, { x: 128, y: 392, anchor: "end" }),
    "redis>m2": straight({ x: 196, y: 352 }, { x: 196, y: 424 }, { x: 208, y: 392, anchor: "start" }),
    "m2>m2": {
      d: "M328,476 C392,476 392,540 332,540",
      travel: null,
      label: { x: 392, y: 466, anchor: "end" },
    },
  },
};

/** @throws when a layout has no arrow for a step, which is a programming error */
export function edgeOf(layout: Layout, from: NodeId, to: NodeId): Edge {
  const edge = layout.edges[edgeKey(from, to)];
  if (!edge) throw new Error(`No arrow from ${from} to ${to}`);
  return edge;
}
