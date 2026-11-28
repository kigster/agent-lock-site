import { COLORS, color } from "./colors";
import type { ColorToken } from "./colors";
import { CONTAINERS, RADII } from "./shape";
import { FONTS, TYPE_SCALE } from "./type";
import type { TypeStep } from "./type";

function colorDeclaration(token: ColorToken): string {
  const [light, dark] = [color(token.name, "light"), color(token.name, "dark")];
  return `  --${token.name}: ${light === dark ? light : `light-dark(${light}, ${dark})`};`;
}

function typeDeclarations(step: TypeStep): string[] {
  return [
    `  --text-${step.name}: ${step.size};`,
    ...(step.leading ? [`  --text-${step.name}--line-height: ${step.leading};`] : []),
    ...(step.tracking ? [`  --text-${step.name}--letter-spacing: ${step.tracking};`] : []),
  ];
}

/**
 * The stylesheet every token becomes. `src/styles/tokens.css` is this string,
 * written by `just tokens`; a test fails when the two differ.
 *
 * The colours are declared on `.asphalt` as well as `:root` because a custom
 * property resolves where it is declared: a dark well inside the light theme
 * has to resolve them again under its own `color-scheme`.
 */
export function tokensCss(): string {
  return [
    "/* Generated from src/lib/design by `just tokens`. Edit the source, not this file. */",
    "",
    ":root {",
    "  color-scheme: light dark;",
    "}",
    "",
    ':root[data-theme="light"] {',
    "  color-scheme: light;",
    "}",
    "",
    ':root[data-theme="dark"],',
    ".asphalt {",
    "  color-scheme: dark;",
    "}",
    "",
    ":root,",
    ".asphalt {",
    ...COLORS.map(colorDeclaration),
    "}",
    "",
    "@theme inline {",
    ...COLORS.filter((token) => token.kind !== "holder").map((token) => `  --color-${token.name}: var(--${token.name});`),
    ...FONTS.map((font) => `  --font-${font.name}: var(${font.variable}), ${font.fallback};`),
    ...TYPE_SCALE.flatMap(typeDeclarations),
    ...RADII.map((radius) => `  --radius-${radius.name}: ${radius.value};`),
    ...CONTAINERS.map((container) => `  --container-${container.name}: ${container.value};`),
    "}",
    "",
  ].join("\n");
}
