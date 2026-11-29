import type { CSSProperties } from "react";
import { TranscriptLine } from "@/components/code/transcript-line";
import { STEPS, terminalAt, terminalHeight, terminalWidth } from "@/lib/machines";
import type { Machine } from "@/lib/machines";

// The mono face's advance, as a share of its size, with a little to spare.
const ADVANCE = 0.62;
const LINE = 1.6;

// A line of the `show repo` table, which the site's mono face cannot draw.
const BOX = /^[┌│├└]/;

/**
 * One machine's terminal. Its font shrinks until its widest line, the
 * `show repo` table, fits the width it is given, and it is as tall as it will
 * ever need to be, so the page never moves while the story plays.
 */
export function MachineTerminal({ machine, step, still }: { machine: Machine; step: number; still: boolean }) {
  const lines = terminalAt(machine.id, still ? STEPS.length : step);
  const style = {
    "--columns": terminalWidth(machine.id),
    fontSize: `clamp(6.5px, calc((100cqi - 2.5rem) / (var(--columns) * ${ADVANCE})), var(--text-code))`,
    minHeight: `calc(${terminalHeight(machine.id) * LINE}em + 1.75rem)`,
    lineHeight: LINE,
  } as CSSProperties;

  return (
    <div className="asphalt overflow-hidden rounded-panel border border-hairline bg-well text-ink" data-terminal={machine.id}>
      <p className="flex flex-wrap gap-x-3 border-b border-hairline px-4 py-2 text-micro">
        <span className="font-semibold">{machine.name}</span>
        <span className="font-mono text-soft">
          {machine.host}:{machine.path}
        </span>
      </p>
      <div className="@container">
        <div
          role="log"
          aria-label={`${machine.name}'s terminal`}
          tabIndex={0}
          className="overflow-x-auto whitespace-pre px-5 py-3.5 font-mono"
          style={style}
        >
          {lines.map((line, index) => (
            <div
              key={index}
              className={`${!still && line.step === step ? "line-new" : ""} ${BOX.test(line.text) ? "box-drawing" : ""}`}
              data-step={line.step}
            >
              <TranscriptLine line={line.text} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
