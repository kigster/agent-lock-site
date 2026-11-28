import localFont from "next/font/local";

// The fonts ship with the app, from the @fontsource packages, never from a CDN.
// Barlow Condensed is loaded at 600 only: asking for a weight that is not
// bundled makes the browser fake it.

export const barlowCondensed = localFont({
  src: "../../node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-600-normal.woff2",
  weight: "600",
  style: "normal",
  display: "swap",
  variable: "--font-barlow-condensed",
  fallback: ["Arial Narrow", "sans-serif"],
});

export const overpass = localFont({
  src: "../../node_modules/@fontsource-variable/overpass/files/overpass-latin-wght-normal.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-overpass",
  fallback: ["system-ui", "sans-serif"],
});

export const overpassMono = localFont({
  src: "../../node_modules/@fontsource-variable/overpass-mono/files/overpass-mono-latin-wght-normal.woff2",
  weight: "300 700",
  style: "normal",
  display: "swap",
  variable: "--font-overpass-mono",
  preload: false,
  fallback: ["ui-monospace", "monospace"],
});
