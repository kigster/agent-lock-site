import { describe, expect, it } from "vitest";
import {
  ACTS,
  MACHINES,
  actOf,
  stepsOf,
  OPENING,
  STEPS,
  TALL,
  WIDE,
  boxTable,
  edgeOf,
  glyphsOn,
  reducePlayer,
  running,
  stepAt,
  terminalAt,
  terminalHeight,
  terminalWidth,
} from "@/lib/machines";
import type { Player } from "@/lib/machines";

describe("boxTable", () => {
  it("draws the box alock show draws, each column as wide as its widest cell", () => {
    expect(boxTable(["Scope", "Holder"], [["lib/**", "backend-builder"]])).toEqual([
      "┌────────┬─────────────────┐",
      "│ Scope  │ Holder          │",
      "├────────┼─────────────────┤",
      "│ lib/** │ backend-builder │",
      "└────────┴─────────────────┘",
    ]);
  });

  it("pads a short row rather than breaking the box", () => {
    expect(boxTable(["A", "B"], [["x"]])[3]).toBe("│ x │   │");
  });
});

describe("the story", () => {
  it("numbers its nine steps ❶ to ❾", () => {
    expect(STEPS.map((step) => step.glyph).join("")).toBe("❶❷❸❹❺❻❼❽❾");
    expect(STEPS.map((step) => step.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it("colours grants green, refusals and waiting red, and the rest neutral", () => {
    expect(STEPS.map((step) => step.tone)).toEqual([
      "go",
      "go",
      "neutral",
      "neutral",
      "alarm",
      "alarm",
      "alarm",
      "neutral",
      "go",
    ]);
  });

  it("finds a step by number, and refuses one it does not have", () => {
    expect(stepAt(6).label).toBe("REFUSED");
    expect(() => stepAt(10)).toThrow("no step 10");
  });

  it("puts two clones of one repository at two different paths", () => {
    expect(MACHINES.m1.path).not.toBe(MACHINES.m2.path);
    expect(MACHINES.m1.host).not.toBe(MACHINES.m2.host);
  });

  it("shows Machine 2 one lock, from another host, whose liveness it cannot check", () => {
    const table = stepAt(4).lines;

    expect(table[1]).toMatch(/Scope .* Holder .* Held .* Alive .* Release/);
    expect(table[3]).toContain("backend-builder");
    expect(table[3]).toContain("unknown");
    expect(table[3]).toContain("# main on turing-laptop");
    expect(new Set(table.map((line) => line.length)).size).toBe(1);
  });

  it("holds the lock in Redis from ❷ until the release at ❽, then hands it to the harness", () => {
    expect(STEPS.map((step) => step.scene.holder)).toEqual([
      null,
      "backend-builder",
      "backend-builder",
      "backend-builder",
      "backend-builder",
      "backend-builder",
      "backend-builder",
      null,
      "harness",
    ]);
  });
});

describe("the terminals", () => {
  it("collect each machine's own lines, up to the step shown", () => {
    expect(terminalAt("m1", 1).map((line) => line.text)).toEqual([
      '$ AGENT_ID=backend-builder alock acquire "lib/billing/**" "rewriting the invoices"',
    ]);
    expect(terminalAt("m2", 2)).toEqual([]);
    expect(terminalAt("m2", 6).at(-3)).toEqual({ step: 6, text: "REFUSED, do not write here" });
  });

  it("know their tallest and widest moments in advance", () => {
    expect(terminalHeight("m1")).toBe(4);
    expect(terminalHeight("m2")).toBe(terminalAt("m2", 9).length);
    expect(terminalWidth("m2")).toBe(stepAt(4).lines[0]!.length + 2);
  });

  it("list every glyph that travels one arrow, for the storyboard", () => {
    expect(glyphsOn("m1", "redis")).toBe("❶❽");
    expect(glyphsOn("redis", "m2")).toBe("❹❻❾");
    expect(glyphsOn("m2", "m2")).toBe("❼");
  });
});

describe("the layouts", () => {
  it("draw an arrow for every step, wide and tall", () => {
    for (const layout of [WIDE, TALL]) {
      for (const step of STEPS) expect(edgeOf(layout, step.from, step.to).d).toMatch(/^M/);
    }
  });

  it("send a packet along every arrow but the loop", () => {
    expect(edgeOf(WIDE, "m1", "redis").travel).not.toBeNull();
    expect(edgeOf(WIDE, "m2", "m2").travel).toBeNull();
  });

  it("refuse an arrow nobody draws", () => {
    expect(() => edgeOf(WIDE, "m1", "m2")).toThrow("No arrow from m1 to m2");
  });
});

describe("the player", () => {
  const onScreen: Player = { ...OPENING, visible: true };

  it("waits off screen, then plays once it is seen", () => {
    expect(running(OPENING)).toBe(false);
    expect(reducePlayer(OPENING, { type: "tick" })).toBe(OPENING);
    expect(reducePlayer(reducePlayer(OPENING, { type: "visible", on: true }), { type: "tick" }).step).toBe(2);
  });

  it("stands still while held by a pointer or focus", () => {
    const held = reducePlayer(onScreen, { type: "hold", on: true });

    expect(reducePlayer(held, { type: "tick" }).step).toBe(1);
    expect(reducePlayer(reducePlayer(held, { type: "hold", on: false }), { type: "tick" }).step).toBe(2);
  });

  it("loops from the last step back to the first", () => {
    expect(reducePlayer({ ...onScreen, step: 9 }, { type: "tick" }).step).toBe(1);
  });

  it("steps by hand in both directions, wrapping, and stops playing", () => {
    expect(reducePlayer(onScreen, { type: "prev" })).toMatchObject({ step: 9, playing: false });
    expect(reducePlayer({ ...onScreen, step: 9 }, { type: "next" })).toMatchObject({ step: 1, playing: false });
  });

  it("pauses and resumes", () => {
    const paused = reducePlayer(onScreen, { type: "toggle" });

    expect(running(paused)).toBe(false);
    expect(reducePlayer(paused, { type: "tick" }).step).toBe(1);
    expect(running(reducePlayer(paused, { type: "toggle" }))).toBe(true);
  });
});

describe("the acts", () => {
  it("are Claim, Refused and Hand-over, opening on steps 1, 3 and 8", () => {
    expect(ACTS.map((act) => [act.label, act.first])).toEqual([
      ["Claim", 1],
      ["Refused", 3],
      ["Hand-over", 8],
    ]);
  });

  it("cover every step exactly once, in order", () => {
    expect(ACTS.flatMap(stepsOf)).toEqual(STEPS.map((step) => step.number));
  });

  it("name the act a step belongs to", () => {
    expect([1, 2, 3, 7, 8, 9].map((step) => actOf(step).id)).toEqual([
      "claim",
      "claim",
      "refused",
      "refused",
      "hand-over",
      "hand-over",
    ]);
  });

  it("refuse a step the story does not have", () => {
    expect(() => actOf(0)).toThrow("no step 0");
    expect(() => actOf(10)).toThrow("no step 10");
  });
});

describe("picking an act", () => {
  const onScreen: Player = { ...OPENING, visible: true };

  it("jumps to its first step and keeps playing", () => {
    expect(reducePlayer({ ...onScreen, step: 2 }, { type: "goto", step: 8 })).toMatchObject({ step: 8, playing: true });
  });

  it("ignores a step the story does not have", () => {
    expect(reducePlayer(onScreen, { type: "goto", step: 0 })).toBe(onScreen);
    expect(reducePlayer(onScreen, { type: "goto", step: 10 })).toBe(onScreen);
  });
});
