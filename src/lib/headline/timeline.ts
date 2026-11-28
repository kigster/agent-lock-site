/**
 * The hero headline's loop, in milliseconds. Each line is typed fast, then
 * gains its dots one beat apart; one beat after its last dot comes the next
 * line, or the check mark. The check holds, then the whole loop starts over
 * from an empty headline.
 */
export const HEADLINE_TIMING = { keyMs: 40, dotMs: 150, holdMs: 10000, dots: [5, 8] } as const;

export type HeadlineTiming = { keyMs: number; dotMs: number; holdMs: number; dots: readonly [number, number] };

/** How much of one line is showing. */
export interface LineFrame {
  typed: number;
  dots: number;
}

/** What the headline shows at one moment of the loop. */
export interface HeadlineFrame {
  first: LineFrame;
  second: LineFrame;
  checked: boolean;
}

export interface HeadlineTimeline {
  /** The dots each line ends with, first line first. */
  dots: readonly [number, number];
  /** The length of one loop, check mark and hold included. */
  cycleMs: number;
  /** The headline once the check is showing: what a visitor who asked for less motion sees. */
  final: HeadlineFrame;
  /** @returns what shows `elapsed` ms after the loop first started */
  frameAt: (elapsed: number) => HeadlineFrame;
  /** @returns how long until the frame next changes, never less than 1ms */
  untilNext: (elapsed: number) => number;
}

/**
 * @param first the line typed first, such as "lock acquired"
 * @param second the line typed once the first has its dots
 * @param timing how fast each step runs, and how many dots each line gets
 * @returns the loop, as pure functions of the time since it started
 */
export function headlineTimeline(first: string, second: string, timing: HeadlineTiming = HEADLINE_TIMING): HeadlineTimeline {
  const { keyMs, dotMs, holdMs, dots } = timing;
  const span = (text: string, count: number) => text.length * keyMs + (count + 1) * dotMs;
  const secondAt = span(first, dots[0]);
  const checkAt = secondAt + span(second, dots[1]);
  const cycleMs = checkAt + holdMs;

  function lineAt(text: string, count: number, since: number): LineFrame {
    if (since < 0) return { typed: 0, dots: 0 };
    const typed = Math.min(text.length, Math.floor(since / keyMs) + 1);
    const shown = Math.max(0, Math.min(count, Math.floor((since - text.length * keyMs) / dotMs)));
    return { typed, dots: shown };
  }

  // Every moment the frame changes, in order, within one loop.
  function lineEvents(text: string, count: number, start: number): number[] {
    const keys = Array.from({ length: text.length }, (_, index) => start + index * keyMs);
    const marks = Array.from({ length: count }, (_, index) => start + text.length * keyMs + (index + 1) * dotMs);
    return [...keys, ...marks];
  }
  const events = [...lineEvents(first, dots[0], 0), ...lineEvents(second, dots[1], secondAt), checkAt, cycleMs];

  const position = (elapsed: number) => ((elapsed % cycleMs) + cycleMs) % cycleMs;

  function frameAt(elapsed: number): HeadlineFrame {
    const at = position(elapsed);
    return {
      first: lineAt(first, dots[0], at),
      second: lineAt(second, dots[1], at - secondAt),
      checked: at >= checkAt,
    };
  }

  function untilNext(elapsed: number): number {
    const at = position(elapsed);
    // The loop's own end is the last event, and `at` is always short of it.
    const next = events.find((event) => event > at)!;
    return Math.max(1, Math.ceil(next - at));
  }

  return { dots, cycleMs, final: frameAt(checkAt), frameAt, untilNext };
}
