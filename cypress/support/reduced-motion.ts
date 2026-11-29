/**
 * Make the page believe its visitor asked for less motion. The answer for the
 * reduced-motion query is a real MediaQueryList for "all", which always
 * matches, so code that listens for changes on it keeps working; a plain
 * object copied from one would lose its methods.
 */
export function stubReducedMotion(win: Cypress.AUTWindow) {
  const real = win.matchMedia.bind(win);
  cy.stub(win, "matchMedia").callsFake((query: string) =>
    real(query.includes("prefers-reduced-motion") ? "all" : query),
  );
}
