// The hero headline's loop, driven by a fake clock. The timings themselves are
// unit-tested in tests/unit/headline; this checks the page draws them.
const line = (index: number) => cy.get("[data-headline-typing] > span").eq(index);

// The loop starts when React hydrates and its effect runs, which takes real
// time the fake clock does not advance. Wait for the loop to set its first
// timer (data-running), then step the fake clock to fire it.
function untilStarted() {
  cy.get("[data-headline-typing][data-running]").should("exist");
  cy.tick(1);
}

describe("the hero headline", () => {
  beforeEach(() => {
    cy.clock();
    cy.visit("/");
    untilStarted();
  });

  it("types the first line, dots it, then types the second and ends on a green check", () => {
    line(0).should("have.attr", "data-typed", "1");
    line(0).should(($line) => expect($line.css("color")).to.eq($line.closest("body").css("color")));
    cy.tick(600);
    line(0).should("have.attr", "data-typed", "13").and("have.attr", "data-dots", "0");

    cy.tick(200);
    line(0).should("have.attr", "data-dots", "1");
    line(1).should("have.attr", "data-typed", "0");

    cy.tick(1100);
    line(0).should("have.attr", "data-dots", "5");
    line(1).should("not.have.attr", "data-typed", "0");

    cy.tick(1450);
    line(1).should("have.attr", "data-typed", "16").and("have.attr", "data-dots", "8");
    cy.get(".headline-check").should("have.attr", "data-checked", "false");

    cy.tick(100);
    cy.get(".headline-check")
      .should("have.attr", "data-checked", "true")
      .and("have.css", "color", "rgb(31, 196, 92)")
      .and(($check) => {
        const own = parseFloat(getComputedStyle($check[0]).fontSize);
        const headline = parseFloat(getComputedStyle($check.closest("h1")[0]).fontSize);
        expect(own / headline).to.be.closeTo(1.3, 0.01);
      });

    // The check holds for ten seconds, and the loop starts over.
    cy.tick(9000);
    cy.get(".headline-check").should("have.attr", "data-checked", "true");
    cy.tick(1100);
    line(0).should("have.attr", "data-dots", "0");
    line(1).should("have.attr", "data-typed", "0");
    cy.get(".headline-check").should("have.attr", "data-checked", "false");
  });

  it("never changes the headline's height while it types", () => {
    cy.get("h1").then(($h1) => {
      const height = $h1[0].getBoundingClientRect().height;
      cy.tick(12000);
      cy.get(".headline-check").should("have.attr", "data-checked", "true");
      cy.get("h1").should(($after) => {
        expect($after[0].getBoundingClientRect().height).to.eq(height);
      });
    });
  });
});
