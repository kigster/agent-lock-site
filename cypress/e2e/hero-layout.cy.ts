// The hero's headline and its copy sit side by side only from 1150px up.
// At the default lg breakpoint (1024px) the headline crowded the copy column.
const HERO_BREAKPOINT = 1150;

function heroBoxes() {
  return cy.get("section#top h1").then(($h1) =>
    cy.get("section#top .text-lede").then(($lede) => ({
      headline: $h1[0].getBoundingClientRect(),
      copy: $lede[0].getBoundingClientRect(),
    })),
  );
}

describe("the hero layout", () => {
  it("stacks the copy under the headline just below the breakpoint", () => {
    cy.viewport(HERO_BREAKPOINT - 1, 900);
    cy.visit("/");

    heroBoxes().then(({ headline, copy }) => {
      expect(copy.top).to.be.at.least(headline.bottom);
    });
  });

  it("puts the copy beside the headline at the breakpoint", () => {
    cy.viewport(HERO_BREAKPOINT, 900);
    cy.visit("/");

    heroBoxes().then(({ headline, copy }) => {
      expect(copy.left).to.be.at.least(headline.right);
    });
  });
});
