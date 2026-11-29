"use client";

import { useRef } from "react";
import type { KeyboardEvent } from "react";
import { ACTS, actOf } from "@/lib/machines";

/**
 * The three acts of the story as tabs, in the style of the sopsy-cli.dev
 * diagram: a numbered pill each. The tab of the act being played lights as its
 * first step starts; picking one jumps to that step. Left and right arrows move
 * between them, as a tablist's keys do.
 */
export function ActTabs({ step, onPick }: { step: number; onPick: (first: number) => void }) {
  const current = actOf(step);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const by = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!by) return;
    event.preventDefault();
    const next = (ACTS.indexOf(current) + by + ACTS.length) % ACTS.length;
    onPick(ACTS[next]!.first);
    tabs.current[next]?.focus();
  }

  return (
    <div role="tablist" aria-label="The story's acts" className="flex flex-wrap gap-2.5" onKeyDown={onKeyDown}>
      {ACTS.map((act, index) => {
        const selected = act === current;
        return (
          <button
            key={act.id}
            ref={(element) => {
              tabs.current[index] = element;
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            data-act={act.id}
            onClick={() => onPick(act.first)}
            className={`inline-flex cursor-pointer items-center gap-2.5 rounded-full border py-1.5 pr-4 pl-1.5 font-condensed text-body font-semibold leading-none transition-colors ${
              selected ? "border-brand bg-plate text-ink" : "border-hairline text-soft hover:border-soft hover:text-ink"
            }`}
          >
            <span
              className={`grid size-7 place-items-center rounded-full font-mono text-micro ${
                selected ? "bg-brand text-on-brand" : "bg-hairline text-ink"
              }`}
            >
              {index + 1}
            </span>
            {act.label}
          </button>
        );
      })}
    </div>
  );
}
