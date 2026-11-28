import { defineConfig } from "cypress";

export default defineConfig({
  e2e: {
    // `pnpm e2e` serves the production build here, on a port nothing else uses.
    baseUrl: "http://localhost:3417",
    supportFile: "cypress/support/e2e.ts",
    specPattern: "cypress/e2e/**/*.cy.ts",
    video: false,
    viewportWidth: 1440,
    viewportHeight: 900,
  },
});
