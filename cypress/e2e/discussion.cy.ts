// The Discussion page: a giscus thread over the repository's GitHub
// Discussions. giscus.app itself is stubbed, so the suite never reaches it.
const SCRIPT = "[data-testid=giscus] script";

describe("the discussion page", () => {
  beforeEach(() => {
    cy.intercept("GET", "https://giscus.app/client.js", { body: "", headers: { "content-type": "text/javascript" } }).as("giscus");
  });

  it("is the third item on the bar, labelled User Comments, and opens its own page", () => {
    cy.viewport(1280, 800);
    cy.visit("/");
    cy.get("header nav[aria-label=Sections] > ul > li").eq(2).find("a").should("have.attr", "href", "/discussion").and("have.text", "User Comments").click();

    cy.location("pathname").should("eq", "/discussion");
    cy.get("main > section:visible").should("have.length", 1).first().should("have.id", "discussion");
    cy.get("section#discussion h2").should("have.text", "Discussion");
  });

  it("loads one giscus thread, in the General category, under a named discussion", () => {
    cy.visit("/discussion");

    cy.get(SCRIPT)
      .should("have.length", 1)
      .and("have.attr", "src", "https://giscus.app/client.js")
      .and("have.attr", "data-repo", "kigster/agent-lock")
      .and("have.attr", "data-repo-id", "R_kgDOUUCbuw")
      .and("have.attr", "data-category", "General")
      .and("have.attr", "data-category-id", "DIC_kwDOUUCbu84DMOQr")
      .and("have.attr", "data-mapping", "specific")
      .and("have.attr", "data-term", "agent-lock: discussion")
      .and("have.attr", "data-loading", "lazy");
  });

  it("matches the site's theme: dark by default, light once picked", () => {
    cy.visit("/discussion", { onBeforeLoad: (win) => win.localStorage.removeItem("theme") });
    cy.get(SCRIPT).should("have.attr", "data-theme", "dark_protanopia");

    cy.visit("/discussion", { onBeforeLoad: (win) => win.localStorage.setItem("theme", "light") });
    cy.get(SCRIPT).should("have.attr", "data-theme", "light");
  });
});
