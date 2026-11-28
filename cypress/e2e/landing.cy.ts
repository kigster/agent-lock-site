const SECTIONS = ["refusal", "families", "machines", "ruby", "openlanes", "install"];

describe("the landing page", () => {
  beforeEach(() => {
    cy.visit("/");
  });

  it("opens on the headline and the install command", () => {
    cy.get("h1").should("have.text", "Claim before you write.").and("be.visible");
    cy.contains("gem install agent-lock").should("be.visible");
  });

  it("has every section the navigation points at", () => {
    SECTIONS.forEach((id) => {
      cy.get(`header nav a[href="#${id}"]`).should("exist");
      cy.get(`section#${id} h2`).should("exist");
    });
  });

  it("sets its headings in Barlow Condensed SemiBold", () => {
    cy.get("h1").should("have.css", "font-weight", "600");
    cy.get("h1").should(($h1) => {
      expect($h1.css("font-family")).to.match(/barlow/i);
    });
  });

  it("copies the install command and says so", () => {
    cy.window().then((win) => {
      cy.stub(win.navigator.clipboard, "writeText").as("writeText").resolves();
    });

    cy.get('button[aria-label="Copy install command"]').click();

    cy.get("@writeText").should("have.been.calledOnceWith", "gem install agent-lock");
    cy.get('button[aria-label="Copied install command"]').should("contain", "Copied");
  });

  it("switches theme and remembers the choice", () => {
    cy.get("html").should("not.have.attr", "data-theme");

    cy.get('button[aria-label="Switch between light and dark theme"]').click();
    cy.get("html")
      .invoke("attr", "data-theme")
      .then((chosen) => {
        expect(chosen).to.be.oneOf(["light", "dark"]);
        cy.reload();
        cy.get("html").should("have.attr", "data-theme", chosen);
      });
  });

  it("keeps code dark in the light theme", () => {
    cy.get("html").invoke("attr", "data-theme", "light");

    cy.get("body").should("have.css", "background-color", "rgb(233, 237, 241)");
    cy.get('[role="log"]').parent().should("have.css", "background-color", "rgb(10, 16, 27)");
  });

  it("links out to the source, the docs and OpenLanes", () => {
    ["https://github.com/kigster/agent-lock", "https://kigster.github.io/agent-lock/", "https://github.com/kigster/openlanes"].forEach(
      (href) => {
        cy.get(`a[href^="${href}"]`).should("exist");
      },
    );
  });

  it("never scrolls sideways on a phone", () => {
    cy.viewport(390, 844);
    cy.visit("/");

    cy.document().should((doc) => {
      expect(doc.documentElement.scrollWidth).to.be.at.most(doc.documentElement.clientWidth);
    });
    cy.get("h1").should("be.visible");
  });
});
