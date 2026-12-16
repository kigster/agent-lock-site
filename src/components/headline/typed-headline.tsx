"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { headlineTimeline } from "@/lib/headline";
import { finishIntro } from "./intro";
import type { HeadlineFrame, LineFrame } from "@/lib/headline";

const EMPTY: HeadlineFrame = { first: { typed: 0, dots: 0 }, second: { typed: 0, dots: 0 }, checked: false };

// U+2060 keeps the mark on the line of the word it ends; U+FE0E asks for the
// text glyph, which takes a colour, rather than the emoji, which does not.
const CHECK = "\u2060\u2611\uFE0E";

/**
 * One line of the headline. What is not showing yet is still laid out,
 * invisibly, so the headline never reflows while it types.
 */
function TypedLine({
  text,
  frame,
  maxDots,
  checked,
  className = "",
}: {
  text: string;
  frame: LineFrame;
  maxDots: number;
  checked?: boolean;
  className?: string;
}) {
  // A frame from an older timing (kept across a hot reload) may carry more
  // dots than this one allows; draw no more than it does.
  const dots = Math.min(frame.dots, maxDots);
  return (
    <span className={`block ${className}`} data-typed={frame.typed} data-dots={dots}>
      {text.slice(0, frame.typed)}
      <span className="invisible">{text.slice(frame.typed)}</span>
      {".".repeat(dots)}
      <span className="invisible">{".".repeat(maxDots - dots)}</span>
      {checked === undefined ? null : (
        <span className={`headline-check ${checked ? "" : "invisible"}`} data-checked={checked}>
          {CHECK}
        </span>
      )}
    </span>
  );
}

/**
 * The hero headline, typed line by line and looped. A screen reader hears
 * the sentence once; the typing is hidden from it. Asked for less motion, it
 * shows the finished headline and stays still.
 *
 * The clock is `Date.now`, so a test can drive the loop with a fake one.
 */
export function TypedHeadline({ lines }: { lines: readonly [string, string] }) {
  const [first, second] = lines;
  const timeline = useMemo(() => headlineTimeline(first, second), [first, second]);
  const [frame, setFrame] = useState<HeadlineFrame>(EMPTY);
  const typing = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    // Says the loop's first timer is set. React owning the element is not
    // enough: this effect can run after it, and a fake clock stepped in
    // between fires nothing.
    typing.current?.setAttribute("data-running", "");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      timer = setTimeout(() => setFrame(timeline.final), 0);
      return () => clearTimeout(timer);
    }

    const started = Date.now();
    function tick() {
      const elapsed = Date.now() - started;
      setFrame(timeline.frameAt(elapsed));
      timer = setTimeout(tick, timeline.untilNext(elapsed));
    }

    timer = setTimeout(tick, 0);
    return () => clearTimeout(timer);
  }, [timeline]);

  // The first check mark ends the opening: the copy under the headline may come in.
  useEffect(() => {
    if (frame.checked) finishIntro();
  }, [frame.checked]);

  return (
    <>
      <span className="sr-only">{lines.join(", ")}</span>
      <span aria-hidden="true" data-headline-typing ref={typing}>
        <TypedLine text={first} frame={frame.first} maxDots={timeline.dots[0]} className="headline-first" />
        <TypedLine text={second} frame={frame.second} maxDots={timeline.dots[1]} checked={frame.checked} />
      </span>
    </>
  );
}
