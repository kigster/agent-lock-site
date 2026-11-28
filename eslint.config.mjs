import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import designTokens from "./eslint/design-tokens.mjs";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // The palette is the one place a hex value is written. An anchor such as
    // href="#top" is not a colour, and the rule does not read it as one.
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/lib/design/palette.ts"],
    plugins: { design: designTokens },
    rules: { "design/tokens-only": "error" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "coverage/**",
  ]),
]);

export default eslintConfig;
