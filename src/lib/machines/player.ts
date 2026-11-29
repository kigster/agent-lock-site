import { STEPS } from "./story";

/**
 * Where the machines animation is, and whether it may move. It moves only when
 * the reader has not paused it, it is on screen, and nobody is pointing at it
 * or has focus inside it.
 */
export type Player = {
  step: number;
  playing: boolean;
  visible: boolean;
  held: boolean;
};

export type PlayerAction =
  | { type: "tick" }
  | { type: "next" }
  | { type: "prev" }
  | { type: "goto"; step: number }
  | { type: "toggle" }
  | { type: "visible"; on: boolean }
  | { type: "hold"; on: boolean };

/**
 * What each step's own `ms` is multiplied by while playing. Below 1 the story
 * runs faster than its captions were timed for; the pause button stops it.
 */
export const PACE = 0.5;

export const OPENING: Player = { step: 1, playing: true, visible: false, held: false };

/** Whether the next tick should move the story on. */
export function running(player: Player): boolean {
  return player.playing && player.visible && !player.held;
}

// Steps run 1 to the last and round again, in either direction.
function moved(step: number, by: number): number {
  const count = STEPS.length;
  return ((((step - 1 + by) % count) + count) % count) + 1;
}

export function reducePlayer(player: Player, action: PlayerAction): Player {
  switch (action.type) {
    case "tick":
      return running(player) ? { ...player, step: moved(player.step, 1) } : player;
    case "next":
      // A reader who steps by hand wants to stay on the step they chose.
      return { ...player, step: moved(player.step, 1), playing: false };
    case "prev":
      return { ...player, step: moved(player.step, -1), playing: false };
    case "goto":
      // A picked tab starts its act and plays on from there, as the tour does.
      return action.step >= 1 && action.step <= STEPS.length ? { ...player, step: action.step } : player;
    case "toggle":
      return { ...player, playing: !player.playing };
    case "visible":
      return { ...player, visible: action.on };
    case "hold":
      return { ...player, held: action.on };
  }
}
