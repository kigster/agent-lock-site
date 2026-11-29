import { describe, expect, it } from "vitest";
import { CONTAINERS, FONTS, RADII, TYPE_SCALE, tokensCss } from "@/lib/design";

describe("the generated stylesheet", () => {
  const css = tokensCss();

  // `just tokens` rewrites the file; in CI a difference fails instead.
  it("is what src/styles/tokens.css holds", async () => {
    await expect(css).toMatchFileSnapshot("../../../src/styles/tokens.css");
  });

  it("writes a themed colour with both of its values", () => {
    expect(css).toContain("--ground: light-dark(#fbf8ee, #060606);");
  });

  it("writes a colour that never changes as a plain value", () => {
    expect(css).toContain("--brand: #e0242b;");
  });

  it("declares the colours again inside a dark well", () => {
    expect(css).toMatch(/:root,\n\.asphalt \{\n {2}--ground/);
    expect(css).toMatch(/\.asphalt \{\n {2}color-scheme: dark;/);
  });

  it("gives Tailwind every colour except the demo's holders", () => {
    expect(css).toContain("--color-accent-ink: var(--accent-ink);");
    expect(css).not.toContain("--color-holder");
  });

  it("gives the display step its own leading and tracking, and no other step", () => {
    expect(css).toContain("--text-display--line-height: 0.86;");
    expect(css).toContain("--text-display--letter-spacing: -0.012em;");
    expect(css.match(/--line-height/g)).toHaveLength(1);
  });

  it("writes every font, type step, radius and width", () => {
    for (const font of FONTS) expect(css).toContain(`--font-${font.name}: var(${font.variable}), ${font.fallback};`);
    for (const step of TYPE_SCALE) expect(css).toContain(`--text-${step.name}: ${step.size};`);
    for (const radius of RADII) expect(css).toContain(`--radius-${radius.name}: ${radius.value};`);
    for (const container of CONTAINERS) expect(css).toContain(`--container-${container.name}: ${container.value};`);
  });
});

describe("the type scale", () => {
  it("names every step once, and sets each in a family that exists", () => {
    const names = TYPE_SCALE.map((step) => step.name);
    expect(new Set(names).size).toBe(names.length);
    const families = FONTS.map((font) => font.name);
    for (const step of TYPE_SCALE) expect(families).toContain(step.family);
  });

  it("sets body text in Cairo and headings in Barlow Condensed", () => {
    expect(FONTS.find((font) => font.name === "sans")?.family).toBe("Cairo");
    expect(FONTS.find((font) => font.name === "condensed")?.family).toBe("Barlow Condensed");
  });
});
