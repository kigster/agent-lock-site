"use client";

import { useRef } from "react";
import type { FocusEvent } from "react";
import { Button, Panel } from "@/components/ui";
import { MACHINES, STEPS, TALL, WIDE, stepAt } from "@/lib/machines";
import type { PlayerAction } from "@/lib/machines";
import { FlowGraph } from "./flow-graph";
import { MachineTerminal } from "./machine-terminal";
import { usePlayer } from "./use-player";

// Pointing at the picture, or tabbing into a terminal, holds the story still.
function holdHandlers(dispatch: (action: PlayerAction) => void) {
  return {
    onPointerEnter: () => dispatch({ type: "hold", on: true }),
    onPointerLeave: () => dispatch({ type: "hold", on: false }),
    onFocus: () => dispatch({ type: "hold", on: true }),
    onBlur: (event: FocusEvent<HTMLElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget)) dispatch({ type: "hold", on: false });
    },
  };
}

function Storyboard() {
  return (
    <ol className="mt-5 grid gap-2 text-note" aria-label="Every step of the story">
      {STEPS.map((step) => (
        <li key={step.number} className={`tone-${step.tone}`} data-step={step.number}>
          <span className="mr-2 font-bold">{step.glyph}</span>
          {step.caption}
        </li>
      ))}
    </ol>
  );
}

/**
 * Two clones of one repository on two machines, sharing one Redis: Machine 1
 * takes a lock, Machine 2 sees it, is refused, waits, and gets it once it is
 * given back. It plays by itself while on screen; under reduced motion it is a
 * numbered storyboard instead.
 */
export function MachinesFlow() {
  const figure = useRef<HTMLElement>(null);
  const { player, still, moving, dispatch } = usePlayer(figure);
  const step = stepAt(player.step);
  const hold = holdHandlers(dispatch);

  return (
    <figure ref={figure} data-testid="machines-flow" data-step={still ? "all" : player.step} data-still={still} data-moving={moving}>
      <div {...hold}>
        <Panel surface="plate" className="px-3 py-4 sm:px-5">
          <FlowGraph layout={WIDE} name="wide" step={step} still={still} className="hidden lg:block" />
          <FlowGraph layout={TALL} name="tall" step={step} still={still} className="mx-auto max-w-[26rem] lg:hidden" />
        </Panel>
      </div>

      {still ? (
        <Storyboard />
      ) : (
        <div className="mt-4 flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
          <p aria-live="polite" data-testid="machines-caption" className={`min-h-[3.2em] max-w-[60ch] text-note tone-${step.tone}`} data-tone={step.tone}>
            <span className="mr-2 font-bold">{step.glyph}</span>
            {step.caption}
          </p>
          <div className="flex items-center gap-2" role="group" aria-label="Step through the story">
            <Button size="sm" onClick={() => dispatch({ type: "prev" })} aria-label="Previous step">
              ← Prev
            </Button>
            <Button size="sm" onClick={() => dispatch({ type: "toggle" })} className="min-w-[4.5rem]">
              {player.playing ? "Pause" : "Play"}
            </Button>
            <Button size="sm" onClick={() => dispatch({ type: "next" })} aria-label="Next step">
              Next →
            </Button>
            <span className="ml-1 font-mono text-micro text-soft" data-testid="step-count">
              {player.step} / {STEPS.length}
            </span>
          </div>
        </div>
      )}

      <div className="mt-5 grid gap-4" {...hold}>
        <MachineTerminal machine={MACHINES.m1} step={player.step} still={still} />
        <MachineTerminal machine={MACHINES.m2} step={player.step} still={still} />
      </div>
    </figure>
  );
}
