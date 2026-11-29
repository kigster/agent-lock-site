import { STEPS } from "./story";

/** One of the story's three acts, as its tab names it. */
export type Act = {
  id: "claim" | "refused" | "hand-over";
  label: string;
  /** The step the act opens on; it runs until the next act opens. */
  first: number;
};

/**
 * The tabs above the machines diagram. Each act owns a run of steps, so a tab
 * lights as its first step starts, and picking a tab jumps to that step.
 */
export const ACTS: readonly Act[] = [
  { id: "claim", label: "Claim", first: 1 },
  { id: "refused", label: "Refused", first: 3 },
  { id: "hand-over", label: "Hand-over", first: 8 },
];

/** @throws when there is no such step, which is a programming error */
export function actOf(step: number): Act {
  if (step < 1 || step > STEPS.length) throw new Error(`The story has no step ${step}`);
  return ACTS.findLast((act) => act.first <= step)!;
}

/** The steps an act covers, first to last. */
export function stepsOf(act: Act): number[] {
  const next = ACTS[ACTS.indexOf(act) + 1]?.first ?? STEPS.length + 1;
  return Array.from({ length: next - act.first }, (_, index) => act.first + index);
}
