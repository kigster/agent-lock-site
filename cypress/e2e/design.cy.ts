// The reference page for the design system. It reads the same token source the
// stylesheet is generated from, so these check that it shows all of it.
describe("the design system page", () => {
  beforeEach(() => {
    cy.visit("/design");
  });

  it("is reachable from the footer of the site", () => {
    cy.visit("/");
    cy.get('footer a[href="/design"]').click();

    cy.location("pathname").should("eq", "/design");
    cy.contains("h1", "Design system").should("be.visible");
  });

  it("asks not to be indexed", () => {
    cy.get('meta[name="robots"]').should("have.attr", "content").and("contain", "noindex");
  });

  it("shows every swatch and every colour token", () => {
    cy.get('[data-testid="palette"] li').should("have.length", 25);
    cy.get('[data-testid="colour-tokens"] tbody tr').should("have.length", 21);
    cy.get('[data-testid="colour-tokens"]').should("contain", "accent-ink").and("contain", "holder-you");
  });

  it("reports no token below its contrast minimum", () => {
    cy.get('[data-testid="colour-tokens"]').should("not.contain", "below the minimum");
    cy.get('[data-testid="colour-tokens"]').should("contain", "to 1");
  });

  it("shows the three families and the nine sizes", () => {
    cy.get('[data-testid="fonts"] dt').should("have.length", 3);
    cy.get('[data-testid="type-scale"] li').should("have.length", 9);
    cy.get('[data-testid="radii"] li').should("have.length", 4);
  });

  it("draws every element", () => {
    ["Button", "Link and inline code", "Panel", "Data table", "Ruled list", "Transcript", "Code block"].forEach((name) => {
      cy.get(`[data-element="${name}"]`).should("exist");
    });
    cy.get('[data-element="Data table"] th[scope="row"]').should("have.length", 3);
  });

  it("gives a link the 7px corner its halo is drawn with", () => {
    cy.get('[data-element="Link and inline code"] a.text-link').first().should("have.css", "border-radius", "7px");
  });

  it("sets a prominent link larger than one in a sentence", () => {
    cy.get('[data-element="Link and inline code"] a.text-link').then(($links) => {
      const sizes = [...$links].map((link) => parseFloat(getComputedStyle(link).fontSize));
      expect(Math.max(...sizes)).to.be.greaterThan(Math.min(...sizes));
    });
  });

  it("names the section in the address, and opens there from that address", () => {
    cy.viewport(1280, 800);
    cy.get('header nav a[href="#type"]').click();
    cy.location("hash").should("eq", "#type");

    cy.visit("/design#elements");
    cy.get("section#elements").should(($section) => {
      expect($section[0].getBoundingClientRect().top).to.be.within(0, 120);
    });
  });

  it("never scrolls sideways on a phone", () => {
    cy.viewport(390, 844);
    cy.visit("/design");

    cy.document().should((doc) => {
      expect(doc.documentElement.scrollWidth).to.be.at.most(doc.documentElement.clientWidth);
    });
  });
});
