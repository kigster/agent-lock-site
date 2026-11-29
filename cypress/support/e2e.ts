// The Vercel analytics scripts exist only on Vercel. Anywhere else they 404,
// which is not a failure of the page under test.
beforeEach(() => {
  cy.intercept("/_vercel/**", { statusCode: 204, body: "" });
});

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      /** The claim map, once its scripted session has finished playing. */
      readyClaimMap(): Chainable<JQuery<HTMLElement>>;
      /** Click one row of the demo repository. */
      claimPath(path: string): Chainable<JQuery<HTMLElement>>;
      /** The terminal beside the tree. */
      terminal(): Chainable<JQuery<HTMLElement>>;
    }
  }
}

Cypress.Commands.add("readyClaimMap", () => cy.get('[data-testid="claim-map"][data-ready="true"]', { timeout: 20000 }));

Cypress.Commands.add("claimPath", (path: string) => cy.get(`[data-path="${path}"]`).click());

Cypress.Commands.add("terminal", () => cy.get('[data-testid="claim-map"] [role="log"]'));

export {};
