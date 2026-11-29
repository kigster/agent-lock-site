"use client";

import { useEffect, useReducer, useSyncExternalStore } from "react";
import type { RefObject } from "react";
import { OPENING, PACE, reducePlayer, running, stepAt } from "@/lib/machines";
import type { Player, PlayerAction } from "@/lib/machines";

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribe(changed: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
}

/** Whether the reader asked for less motion; the server renders the moving version. */
function useStill(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
}

/**
 * The machines animation's player. It ticks only while the figure is on
 * screen, nothing holds it, and the reader has not paused it or asked for less
 * motion.
 */
export function usePlayer(figure: RefObject<HTMLElement | null>): {
  player: Player;
  still: boolean;
  /** Whether the story is moving on by itself right now. */
  moving: boolean;
  dispatch: (action: PlayerAction) => void;
} {
  const [player, dispatch] = useReducer(reducePlayer, OPENING);
  const still = useStill();

  useEffect(() => {
    const element = figure.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => dispatch({ type: "visible", on: entry?.isIntersecting ?? false }),
      { threshold: 0.3 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [figure]);

  const moving = running(player) && !still;

  // One timer per step, so a pause, a hold or a scroll away cancels it cleanly.
  useEffect(() => {
    if (!moving) return;
    const timer = setTimeout(() => dispatch({ type: "tick" }), stepAt(player.step).ms * PACE);
    return () => clearTimeout(timer);
  }, [moving, player.step]);

  return { player, still, moving, dispatch };
}
