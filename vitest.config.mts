import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    coverage: {
      provider: "v8",
      // The rules the page states as fact live in src/lib. The components that
      // draw them are covered by Cypress, in a browser.
      include: ["src/lib/**/*.ts"],
      exclude: ["src/lib/**/types.ts"],
      reporter: ["text", "lcov"],
      thresholds: { statements: 95, branches: 95, functions: 95, lines: 95 },
    },
  },
});
