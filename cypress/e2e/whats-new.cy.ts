// What's new in 5.0: its own page behind Details, reached from the hero and the
// install page, and the way out to the changelog and the GitHub release.
const CHANGELOG = "https://github.com/kigster/agent-lock/blob/main/CHANGELOG.md";
const RELEASE = "https://github.com/kigster/agent-lock/releases/tag/v5.0.0";

describe("what's new in 5.0", () => {
  it("is the first page behind Details, and opens alone", () => {
    cy.viewport(1440, 900);
    cy.visit("/");
    cy.get("[data-testid=details-menu-button]").click();
    cy.get("ul[aria-label=Details] a").first().should("have.attr", "href", "/whats-new").and("have.text", "What's New in 5.0").click();

    cy.location("pathname").should("eq", "/whats-new");
    cy.get("main > section:visible").should("have.length", 1).first().should("have.id", "whats-new");
    cy.get("section#whats-new h2").should("have.text", "What's new in 5.0");
  });

  it("has a title and a canonical address of its own", () => {
    cy.visit("/whats-new");

    cy.title().should("eq", "What's New in 5.0 | agent-lock");
    cy.get('link[rel="canonical"]').should("have.attr", "href").and("match", /\/whats-new$/);
  });

  it("links to the changelog and the GitHub release, each in a new tab", () => {
    cy.visit("/whats-new");

    cy.get("[data-testid=whats-new-changelog]")
      .should("have.attr", "href", CHANGELOG)
      .and("have.attr", "target", "_blank")
      .and("have.attr", "rel", "noopener noreferrer");
    cy.get("[data-testid=whats-new-release]")
      .should("have.attr", "href", RELEASE)
      .and("have.attr", "target", "_blank")
      .and("contain.text", "5.0.0");
  });

  it("walks through the upgrade, ending with the skill and the Ruby changes", () => {
    cy.visit("/whats-new");

    cy.get("[data-testid=upgrade-steps] > li").should("have.length", 6);
    cy.get("[data-testid=upgrade-steps]").should("contain.text", "alock skills install --overwrite").and("contain.text", "AGENT_LOCK_TTL_SECONDS=0");
    cy.get("section#whats-new").should("contain.text", "RENEWED lib/billing/**").and("contain.text", "AMBIGUOUS: docs/**");
  });

  it("lists the bugs 5.0 fixed", () => {
    cy.visit("/whats-new");

    cy.get("[data-testid=bugs-fixed] > li").should("have.length", 5);
  });

  it("is announced in the hero, which swaps to it in place", () => {
    cy.viewport(1280, 800);
    cy.visit("/");
    cy.get("html", { timeout: 10000 }).should("have.attr", "data-intro", "done");

    cy.get("[data-testid=hero-whats-new]").should("be.visible").and("contain.text", "New in 5.0.0");
    cy.get(`[data-testid=hero-whats-new] a[href="${CHANGELOG}"]`).should("have.attr", "target", "_blank");
    cy.get('[data-testid=hero-whats-new] a[href="/whats-new"]').click();

    cy.location("pathname").should("eq", "/whats-new");
    cy.get("main > section:visible").first().should("have.id", "whats-new");
  });

  it("is where the install page sends a reader upgrading from 4.x", () => {
    cy.visit("/install");

    cy.get('section#install a[href="/whats-new"]').should("contain.text", "what’s new in 5.0").click();
    cy.location("pathname").should("eq", "/whats-new");
  });

  it("reads in light and dark, on a phone", () => {
    cy.viewport(390, 844);
    ["dark", "light"].forEach((theme) => {
      cy.visit("/whats-new", { onBeforeLoad: (win) => win.localStorage.setItem("theme", theme) });
      cy.get("html").should("have.attr", "data-theme", theme);
      // Nothing on the page pushes it wider than the phone.
      cy.document().should((doc) => expect(doc.documentElement.scrollWidth).to.be.at.most(390));
    });
  });
});
