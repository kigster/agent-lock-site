import { describe, expect, it } from "vitest";
import { COLORS, color, contrast, lowestContrast, luminance, requiredContrast } from "@/lib/design";
import type { ColorName, ColorToken, Scheme } from "@/lib/design";

const SCHEMES: Scheme[] = ["light", "dark"];
const token = (name: ColorName): ColorToken => COLORS.find((candidate) => candidate.name === name)!;

describe("contrast", () => {
  it("measures black on white as 21 to 1, in either order", () => {
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrast("#ffffff", "#000000")).toBeCloseTo(21, 5);
  });

  it("measures a colour against itself as 1 to 1", () => {
    expect(contrast("#e0242b", "#e0242b")).toBe(1);
  });

  it("puts luminance between black at 0 and white at 1", () => {
    expect(luminance("#000000")).toBe(0);
    expect(luminance("#ffffff")).toBeCloseTo(1, 5);
    expect(luminance("#808080")).toBeCloseTo(0.2159, 3);
  });
});

describe("what each kind of token has to reach", () => {
  it("asks 4.5 to 1 of text, and of a holder's name in the demo", () => {
    expect(requiredContrast(token("soft"))).toBe(4.5);
    expect(requiredContrast(token("holder-you"))).toBe(4.5);
  });

  it("asks 3 to 1 of the brand mark", () => {
    expect(requiredContrast(token("brand"))).toBe(3);
  });

  it("asks nothing of a surface, a rule, or a fill that sits behind text", () => {
    expect(requiredContrast(token("ground"))).toBeNull();
    expect(requiredContrast(token("hairline"))).toBeNull();
    expect(requiredContrast(token("accent"))).toBeNull();
    expect(lowestContrast(token("accent"), "light")).toBeNull();
  });

  it("asks nothing of an ornament, which repeats what the text beside it says", () => {
    expect(requiredContrast(token("check"))).toBeNull();
  });

  it("measures text on a fill against that fill, not against the page", () => {
    // White on the page would be near 1 to 1 in the light theme.
    expect(lowestContrast(token("on-brand"), "light")).toBeGreaterThan(4.5);
    expect(lowestContrast(token("on-accent"), "dark")).toBeGreaterThan(9);
  });

  it("takes the worst surface, which in the dark theme is the plate", () => {
    const onPlate = contrast(color("ink", "dark"), color("plate", "dark"));

    expect(lowestContrast(token("ink"), "dark")).toBe(onPlate);
    expect(onPlate).toBeLessThan(contrast(color("ink", "dark"), color("ground", "dark")));
  });
});

describe("the navigation bar", () => {
  for (const scheme of SCHEMES) {
    it(`keeps its text and the mark legible in the ${scheme} theme`, () => {
      const bar = color("bar", scheme);

      expect(contrast(color("ink", scheme), bar)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(color("soft", scheme), bar)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(color("brand", scheme), bar)).toBeGreaterThanOrEqual(3);
    });

    it(`is a shade off the page in the ${scheme} theme, not the page itself`, () => {
      expect(color("bar", scheme)).not.toBe(color("ground", scheme));
      expect(contrast(color("bar", scheme), color("ground", scheme))).toBeLessThan(1.25);
    });
  }
});

describe("the headline, in brand red at display size", () => {
  it.each(SCHEMES)("reaches the 3 to 1 that large text needs in the %s theme", (scheme) => {
    expect(contrast(color("brand", scheme), color("ground", scheme))).toBeGreaterThanOrEqual(3);
  });
});

describe("the tokens, against WCAG 2.2 AA", () => {
  const measured = COLORS.filter((candidate) => requiredContrast(candidate) !== null);

  for (const scheme of SCHEMES) {
    it.each(measured.map((candidate) => candidate.name))(`%s is legible in the ${scheme} theme`, (name) => {
      expect(lowestContrast(token(name), scheme)).toBeGreaterThanOrEqual(requiredContrast(token(name))!);
    });
  }
});
