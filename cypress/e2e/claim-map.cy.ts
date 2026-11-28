describe("the claim map", () => {
  beforeEach(() => {
    cy.visit("/");
  });

  it("plays a refusal and a grant by itself, then hands over", () => {
    cy.readyClaimMap();

    cy.terminal().should("contain", "REFUSED, do not write here");
    cy.terminal().should("contain", "ACQUIRED app/views/**  (holder: rey-frontend)");
    cy.get('[data-path="app/views"]').should("have.attr", "data-held-by", "rey-frontend");
  });

  it("grants a stranger a free path, and paints it", () => {
    cy.readyClaimMap();
    cy.claimPath("spec");

    cy.terminal().should("contain", 'alock acquire "spec/**"').and("contain", "ACQUIRED spec/**  (holder: you)");
    cy.get('[data-path="spec/billing/tax_spec.rb"]').should("have.attr", "data-held-by", "you");
  });

  it("refuses a stranger inside the dispatcher's claim, naming who holds it", () => {
    cy.readyClaimMap();
    cy.claimPath("lib/billing/tax.rb");

    cy.terminal()
      .should("contain", "HELD  lib/billing/**  by dispatcher")
      .and("contain", "HELD  lib/billing/tax.rb  by luke-backend")
      .and("contain", "intent: tax rounding");
    cy.get('[data-exit="1"]').should("have.length", 2);
  });

  it("lets a child of the dispatcher claim inside it, but not all of it", () => {
    cy.readyClaimMap();
    cy.get('input[name="claim-as"][value="rey-frontend"]').check();

    cy.claimPath("lib/billing/totals.rb");
    cy.terminal().should("contain", "ACQUIRED lib/billing/totals.rb  (holder: rey-frontend)");

    cy.claimPath("lib/billing");
    cy.terminal().should("contain", "is your parent's (dispatcher) whole claim");
  });

  it("releases a claim that is clicked again", () => {
    cy.readyClaimMap();
    cy.claimPath("Gemfile");
    cy.get('[data-path="Gemfile"]').should("have.attr", "data-held-by", "you");

    cy.claimPath("Gemfile");
    cy.terminal().should("contain", "RELEASED Gemfile");
    cy.get('[data-path="Gemfile"]').should("have.attr", "data-held-by", "");
  });

  it("skips the script for a visitor who clicks early", () => {
    cy.claimPath("Gemfile");

    cy.get('[data-testid="claim-map"]').should("have.attr", "data-ready", "true");
    cy.terminal().should("contain", "ACQUIRED Gemfile  (holder: you)");
  });

  it("goes back to the start on reset", () => {
    cy.readyClaimMap();
    cy.claimPath("spec");
    cy.terminal().should("contain", "spec/**");

    cy.contains("button", "Reset the demo").click();
    cy.terminal().should("not.contain", "spec/**");
    cy.get('[data-path="spec"]').should("have.attr", "data-held-by", "");
  });

  // A native button takes Enter and Space by itself; what has to hold is that
  // every row is one, can take focus, and says what activating it does.
  it("offers every path as a labelled button a keyboard can reach", () => {
    cy.readyClaimMap();

    cy.get("[data-path]").should("have.length", 17).each(($row) => {
      expect($row).to.match("button");
    });
    cy.get('[data-path="Gemfile"]').focus().should("have.focus").and("have.attr", "aria-label", "Gemfile: claim file Gemfile, free");
    cy.get('[data-path="lib/billing"]').should(
      "have.attr",
      "aria-label",
      "billing/ dispatcher: claim folder lib/billing, held by dispatcher",
    );
  });
});
