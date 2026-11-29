// Facade for the machines animation: the captured story, its player, and where it is drawn.
export { ACTS, actOf, stepsOf } from "./acts";
export type { Act } from "./acts";
export { boxTable } from "./box";
export { TALL, WIDE, edgeKey, edgeOf } from "./layout";
export type { Box, Edge, EdgeKey, Layout, Point } from "./layout";
export { OPENING, PACE, reducePlayer, running } from "./player";
export type { Player, PlayerAction } from "./player";
export { MACHINES, SCOPE, STEPS, glyphsOn, stepAt, terminalAt, terminalHeight, terminalWidth } from "./story";
export type { Badge, Machine, MachineId, NodeId, Scene, Step, TerminalLine, Tone } from "./story";
