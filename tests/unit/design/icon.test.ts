import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { color } from "@/lib/design";

// The favicon is the square mark from public/logo-svg as a static file, so its colours are written in by hand. This is
// what stops it from keeping last year's brand colour.
describe("src/app/icon.svg", () => {
  const svg = readFileSync("src/app/icon.svg", "utf8");

  it("draws with the brand tokens and nothing else", () => {
    const drawn = new Set(svg.match(/#[0-9a-f]{6}/g));
    expect(drawn).toEqual(new Set([color("brand", "dark"), color("on-brand", "dark"), color("accent", "dark")]));
  });
});
