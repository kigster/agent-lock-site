"use client";

import { useRef } from "react";
import type { FocusEvent } from "react";
import { Button, Panel } from "@/components/ui";
import { MACHINES, STEPS, TALL, WIDE, stepAt } from "@/lib/machines";
import type { PlayerAction, Step } from "@/lib/machines";
import { ActTabs } from "./act-tabs";
import { FlowGraph } from "./flow-graph";
import { MachineTerminal } from "./machine-terminal";
import { usePlayer } from "./use-player";

// Tabbing into a terminal holds the story still, so a keyboard reader can read
// it. A pointer does not: the story plays on until the pause button stops it.
function holdHandlers(dispatch: (action: PlayerAction) => void) {
  return {
    onFocus: () => dispatch({ type: "hold", on: true }),
    onBlur: (event: FocusEvent<HTMLElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget))
        dispatch({ type: "hold", on: false });
    },
  };
}

function Storyboard() {
  return (
    <ol
      className="mt-5 grid gap-2 text-note"
      aria-label="Every step of the story"
    >
      {STEPS.map((step) => (
        <li
          key={step.number}
          className={`tone-${step.tone}`}
          data-step={step.number}
        >
          <span className="mr-2 font-bold">{step.glyph}</span>
          {step.caption}
        </li>
      ))}
    </ol>
  );
}

/**
 * What the current step means, as a pill under the tabs, across the full
 * width. It keeps the step's colour: green for a grant, red for a refusal.
 */
function StatusPill({ step }: { step: Step }) {
  return (
    <p
      aria-live="polite"
      data-testid="machines-caption"
      data-tone={step.tone}
      className={`mb-4 flex min-h-11 w-full items-center gap-2.5 rounded-panel border border-current/40 sm:rounded-full bg-plate px-4 py-2 text-note font-semibold tone-${step.tone}`}
    >
      <span aria-hidden="true">{step.glyph}</span>
      <span>{step.caption}</span>
    </p>
  );
}

/** Pause and play, at the right end of the tabs' row: red while it plays, green while it waits. */
function PlayPause({
  playing,
  onToggle,
}: {
  playing: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={playing ? "Pause the animation" : "Play the animation"}
      aria-pressed={!playing}
      data-testid="play-pause"
      className={`ml-auto inline-flex cursor-pointer items-center gap-2 rounded-full border bg-plate py-1.5 pr-4 pl-1.5 font-condensed text-body font-semibold leading-none transition-colors ${
        playing ? "border-brand text-brand" : "border-go text-go"
      }`}
    >
      {/* Font Awesome Free 6 solid "pause" and "play" (CC BY 4.0, fontawesome.com). */}
      <span className="grid size-7 place-items-center rounded-full bg-current/15">
        {playing ? (
          <svg
            width="12"
            height="16"
            viewBox="0 0 320 512"
            fill="currentColor"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M48 64C21.5 64 0 85.5 0 112V400c0 26.5 21.5 48 48 48H80c26.5 0 48-21.5 48-48V112c0-26.5-21.5-48-48-48H48zm192 0c-26.5 0-48 21.5-48 48V400c0 26.5 21.5 48 48 48h32c26.5 0 48-21.5 48-48V112c0-26.5-21.5-48-48-48H240z" />
          </svg>
        ) : (
          <svg
            width="12"
            height="16"
            viewBox="0 0 384 512"
            fill="currentColor"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M73 39c-14.8-9.1-33.4-9.4-48.5-.9S0 62.6 0 80V432c0 17.4 9.4 33.4 24.5 41.9s33.7 8.1 48.5-.9L361 297c14.3-8.7 23-24.2 23-41s-8.7-32.2-23-41L73 39z" />
          </svg>
        )}
      </span>
      <span aria-hidden="true">{playing ? "Pause" : "Play"}</span>
    </button>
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
    <figure
      ref={figure}
      data-testid="machines-flow"
      data-step={still ? "all" : player.step}
      data-still={still}
      data-moving={moving}
    >
      {still ? null : (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-2.5">
            <ActTabs
              step={player.step}
              onPick={(first) => dispatch({ type: "goto", step: first })}
            />
            <PlayPause
              playing={player.playing}
              onToggle={() => dispatch({ type: "toggle" })}
            />
          </div>
          <StatusPill step={step} />
        </>
      )}

      <Panel surface="plate" className="px-3 py-4 sm:px-5">
        <FlowGraph
          layout={WIDE}
          name="wide"
          step={step}
          still={still}
          className="hidden lg:block"
        />
        <FlowGraph
          layout={TALL}
          name="tall"
          step={step}
          still={still}
          className="mx-auto max-w-[26rem] lg:hidden"
        />
      </Panel>

      {still ? (
        <Storyboard />
      ) : (
        <div className="mt-4 flex justify-end">
          <div
            className="flex items-center gap-2"
            role="group"
            aria-label="Step through the story"
          >
            <Button
              size="sm"
              onClick={() => dispatch({ type: "prev" })}
              aria-label="Previous step"
            >
              ← Prev
            </Button>
            <Button
              size="sm"
              onClick={() => dispatch({ type: "next" })}
              aria-label="Next step"
            >
              Next →
            </Button>
            <span
              className="ml-1 font-mono text-micro text-soft"
              data-testid="step-count"
            >
              {player.step} / {STEPS.length}
            </span>
          </div>
        </div>
      )}

      <div className="mt-5 grid gap-4" {...hold}>
        <MachineTerminal
          machine={MACHINES.m1}
          step={player.step}
          still={still}
        />
        <MachineTerminal
          machine={MACHINES.m2}
          step={player.step}
          still={still}
        />
      </div>
    </figure>
  );
}
