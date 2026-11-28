// WCAG 2.x relative luminance of one sRGB channel, given as 0 to 255.
function channel(value: number): number {
  const scaled = value / 255;
  return scaled <= 0.03928 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
}

/** @returns the relative luminance of `#rrggbb`, from 0 (black) to 1 (white) */
export function luminance(hex: string): number {
  const [red, green, blue] = [1, 3, 5].map((start) => channel(parseInt(hex.slice(start, start + 2), 16)));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/**
 * @returns the WCAG contrast ratio of two `#rrggbb` colours, from 1 to 21;
 *   the order of the arguments does not matter
 */
export function contrast(first: string, second: string): number {
  const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}
