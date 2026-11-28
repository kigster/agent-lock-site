import { describe, expect, it } from "vitest";
import { COLORS, PALETTE, color } from "@/lib/design";

describe("the palette", () => {
  it("writes every swatch as six lowercase hex digits", () => {
    for (const hex of Object.values(PALETTE)) expect(hex).toMatch(/^#[0-9a-f]{6}$/);
  });

  it("holds no two swatches of the same colour", () => {
    const values = Object.values(PALETTE);
    expect(new Set(values).size).toBe(values.length);
  });

  it("has no swatch that no token uses", () => {
    const used = new Set(COLORS.flatMap((token) => [token.light, token.dark]));
    expect(Object.keys(PALETTE).filter((swatch) => !used.has(swatch as keyof typeof PALETTE))).toEqual([]);
  });
});

describe("the semantic colours", () => {
  it("names every token once", () => {
    const names = COLORS.map((token) => token.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it("puts the light theme on the two greys it was specified in", () => {
    expect(color("ground", "light")).toBe("#f0f0f0");
    expect(color("ink", "light")).toBe("#202020");
  });

  it("puts the dark theme on a ground that is almost black", () => {
    expect(color("ground", "dark")).toBe("#060606");
    expect(color("ink", "dark")).toBe("#f0f0f0");
  });

  it("brightens a hovered link in the dark theme only, where a brighter yellow stays legible", () => {
    expect(color("accent-hot", "dark")).not.toBe(color("accent-ink", "dark"));
    expect(color("accent-hot", "light")).toBe(color("accent-ink", "light"));
  });

  it("keeps the well the same dark in both themes", () => {
    expect(color("well", "light")).toBe(color("well", "dark"));
  });

  it("keeps the brand and accent fills the same in both themes", () => {
    expect(color("brand", "light")).toBe(color("brand", "dark"));
    expect(color("accent", "light")).toBe(color("accent", "dark"));
  });

  it("ends the headline with one vivid green in both themes, brighter than a granted claim on the light page", () => {
    expect(color("check", "light")).toBe(color("check", "dark"));
    expect(color("check", "light")).not.toBe(color("go", "light"));
  });

  it("draws a refusal in the brand's red", () => {
    expect(color("alarm", "dark")).toBe(color("brand-ink", "dark"));
    expect(color("alarm", "light")).toBe(color("brand-ink", "light"));
  });

  it("gives the visitor's claims the accent", () => {
    expect(color("holder-you", "dark")).toBe(color("accent-ink", "dark"));
    expect(color("holder-you", "light")).toBe(color("accent-ink", "light"));
  });
});
