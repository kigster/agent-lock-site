/**
 * The base tier: every raw colour the site may use, each written exactly once.
 * Nothing draws with these directly. Components use the semantic tokens in
 * `colors.ts`, which name a job and point at one swatch per theme.
 */
export const PALETTE = {
  night: "#060606",
  coal: "#202020",
  paper: "#f0f0f0",
  cream: "#fbf8ee",
  ceramic: "#e8e3d6",
  white: "#ffffff",
  pit: "#0e0e0e",
  slate: "#161616",
  soot: "#101010",
  mist: "#f4f4f4",
  "rule-dark": "#2e2e2e",
  "rule-light": "#d0d0d0",
  fog: "#a8a8a8",
  smoke: "#5a5a5a",
  red: "#e0242b",
  "red-bright": "#ff6b61",
  "red-deep": "#c0161d",
  mustard: "#ffc61a",
  "mustard-bright": "#ffe45c",
  "mustard-deep": "#735600",
  orange: "#ff8f3d",
  "orange-deep": "#9c4600",
  green: "#45d08a",
  "green-deep": "#177a43",
  "green-vivid": "#1fc45c",
  blue: "#6e9bff",
  "blue-deep": "#1f5fd1",
  violet: "#a98bfa",
  "violet-deep": "#7a45d6",
} as const;

export type Swatch = keyof typeof PALETTE;
