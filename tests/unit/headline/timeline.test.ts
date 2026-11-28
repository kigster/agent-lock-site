import { describe, expect, it } from "vitest";
import { HEADLINE_TIMING, headlineTimeline } from "@/lib/headline";

const FIRST = "lock acquired"; // 13 keys, typed by 520ms
const SECOND = "conflict avoided"; // 16 keys, typed by 640ms
const SECOND_AT = 520 + 6 * 150; // 5 dots, then one more beat
const CHECK_AT = SECOND_AT + 640 + 9 * 150; // 8 dots, then one more beat

describe("the headline loop", () => {
  const timeline = headlineTimeline(FIRST, SECOND);

  it("types fast, dots each line 150ms apart, and holds the check for ten seconds", () => {
    expect(HEADLINE_TIMING).toEqual({ keyMs: 40, dotMs: 150, holdMs: 10000, dots: [5, 8] });
    expect(timeline.dots).toEqual([5, 8]);
    expect(timeline.cycleMs).toBe(CHECK_AT + 10000);
  });

  it("opens on the first key of the first line, and nothing else", () => {
    expect(timeline.frameAt(0)).toEqual({ first: { typed: 1, dots: 0 }, second: { typed: 0, dots: 0 }, checked: false });
  });

  it("types the first line a key every 40ms", () => {
    expect(timeline.frameAt(200).first.typed).toBe(6);
    expect(timeline.frameAt(519).first.typed).toBe(FIRST.length);
  });

  it("adds five dots to the first line, one every 150ms", () => {
    expect(timeline.frameAt(520 + 149).first.dots).toBe(0);
    expect(timeline.frameAt(520 + 150).first.dots).toBe(1);
    expect(timeline.frameAt(520 + 5 * 150).first.dots).toBe(5);
    expect(timeline.frameAt(SECOND_AT - 1).first.dots).toBe(5);
  });

  it("starts the second line one beat after the first line's last dot, keeping those dots", () => {
    expect(timeline.frameAt(SECOND_AT - 1).second.typed).toBe(0);
    expect(timeline.frameAt(SECOND_AT)).toEqual({ first: { typed: 13, dots: 5 }, second: { typed: 1, dots: 0 }, checked: false });
  });

  it("adds eight dots to the second line, then shows the check one beat later", () => {
    expect(timeline.frameAt(SECOND_AT + 640 + 3 * 150).second.dots).toBe(3);
    expect(timeline.frameAt(CHECK_AT - 1)).toEqual({ first: { typed: 13, dots: 5 }, second: { typed: 16, dots: 8 }, checked: false });
    expect(timeline.frameAt(CHECK_AT).checked).toBe(true);
  });

  it("starts over from an empty headline once the check has held", () => {
    expect(timeline.frameAt(timeline.cycleMs - 1).checked).toBe(true);
    expect(timeline.frameAt(timeline.cycleMs)).toEqual(timeline.frameAt(0));
    expect(timeline.frameAt(timeline.cycleMs * 3 + 200)).toEqual(timeline.frameAt(200));
  });

  it("shows the finished headline, check included, as its final frame", () => {
    expect(timeline.final).toEqual(timeline.frameAt(CHECK_AT));
  });

  it("waits exactly as long as the next change", () => {
    expect(timeline.untilNext(0)).toBe(40);
    expect(timeline.untilNext(10)).toBe(30);
    expect(timeline.untilNext(520)).toBe(150);
    expect(timeline.untilNext(CHECK_AT)).toBe(10000);
    expect(timeline.untilNext(timeline.cycleMs - 0.25)).toBe(1);
  });

  it("follows other timings", () => {
    const quick = headlineTimeline("ab", "c", { keyMs: 10, dotMs: 100, holdMs: 50, dots: [2, 1] });

    expect(quick.cycleMs).toBe(20 + 300 + 10 + 200 + 50);
    expect(quick.frameAt(-1)).toEqual(quick.frameAt(quick.cycleMs - 1));
  });
});
