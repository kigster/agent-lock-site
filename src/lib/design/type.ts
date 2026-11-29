/** One of the three families. `variable` is the custom property next/font sets. */
export interface FontFamily {
  name: "sans" | "condensed" | "mono";
  family: string;
  variable: string;
  fallback: string;
  role: string;
}

export const FONTS: readonly FontFamily[] = [
  { name: "sans", family: "Cairo", variable: "--font-cairo", fallback: "system-ui, sans-serif", role: "Body text, at weight 400" },
  {
    name: "condensed",
    family: "Barlow Condensed",
    variable: "--font-barlow-condensed",
    fallback: '"Arial Narrow", sans-serif',
    role: "Every heading, at weight 600 and no other",
  },
  {
    name: "mono",
    family: "Overpass Mono",
    variable: "--font-overpass-mono",
    fallback: 'ui-monospace, "SF Mono", monospace',
    role: "Code, commands, paths, and anything alock prints, at weight 600",
  },
];

/** One step of the type scale. `leading` and `tracking` are set only where the step needs its own. */
export interface TypeStep {
  name: string;
  size: string;
  family: FontFamily["name"];
  leading?: string;
  tracking?: string;
  role: string;
}

/** The whole scale, largest first. A size that is not here is not used. */
export const TYPE_SCALE: readonly TypeStep[] = [
  {
    name: "display",
    size: "clamp(3.825rem, 11.7vw, 7.65rem)",
    family: "condensed",
    leading: "0.86",
    tracking: "-0.012em",
    role: "The one headline of a page",
  },
  // Two fifths of the display step at every width, so it keeps its proportion to the headline.
  { name: "tagline", size: "clamp(1.53rem, 4.68vw, 3.06rem)", family: "condensed", role: "The line under the headline" },
  { name: "headline", size: "clamp(2.25rem, 5.2vw, 3.75rem)", family: "condensed", role: "A section title" },
  { name: "numeral", size: "2.5rem", family: "condensed", role: "The number of a step" },
  { name: "title", size: "1.75rem", family: "condensed", role: "A heading inside a section" },
  { name: "lede", size: "1.125rem", family: "sans", role: "The paragraph that opens a section" },
  { name: "body", size: "1.0625rem", family: "sans", role: "Running text" },
  { name: "note", size: "0.9375rem", family: "sans", role: "Secondary text, tables, navigation, buttons" },
  { name: "code", size: "0.8125rem", family: "mono", role: "Code, terminals, and small controls" },
  { name: "micro", size: "0.75rem", family: "mono", role: "A tag on a row of the demo" },
];
