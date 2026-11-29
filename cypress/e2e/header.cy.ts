// The bar: which logo it shows at which width, and the menu that stands in for
// the nav once the screen is too narrow for it.
const visibleLogos = () => cy.get("header a[aria-label^='agent-lock'] > :visible");

describe("the header", () => {
  it("shows the horizontal logo with its letters on a wide screen", () => {
    cy.viewport(1280, 800);
    cy.visit("/");

    visibleLogos().should("have.length", 1).and("contain.text", "agent-lock");
    cy.get("[data-testid=section-menu-button]").should("not.be.visible");
  });

  it("sets the letters dark on the light bar and white on the dark one", () => {
    cy.viewport(1280, 800);
    cy.visit("/");

    cy.get("html").invoke("attr", "data-theme", "light");
    cy.get("header text").should("have.css", "fill", "rgb(22, 22, 22)");
    cy.get("html").invoke("attr", "data-theme", "dark");
    cy.get("header text").should("have.css", "fill", "rgb(255, 255, 255)");
  });

  it("collapses to the square mark on a phone", () => {
    cy.viewport(390, 844);
    cy.visit("/");

    visibleLogos().should("have.length", 1).and("not.contain.text", "agent-lock");
  });

  it("casts a dark shadow behind the mark in the light theme only, and none behind the letters", () => {
    cy.viewport(1280, 800);
    cy.visit("/");
    const mark = () => cy.get("header .brand-mark:visible");

    cy.get("html").invoke("attr", "data-theme", "light");
    mark().should(($mark) => {
      expect(getComputedStyle($mark[0]).filter).to.match(/drop-shadow\(rgba\(0, 0, 0, 0\.7\) 0px 0px 5px\)/);
    });
    cy.get("header text").should(($text) => {
      expect(getComputedStyle($text[0]).filter).to.eq("none");
      expect(getComputedStyle($text[0].closest("svg")!).filter).to.eq("none");
    });

    cy.get("html").invoke("attr", "data-theme", "dark");
    mark().should(($mark) => {
      expect(getComputedStyle($mark[0]).filter).to.match(/rgba\(0, 0, 0, 0\)/);
    });
  });

  it("opens a section menu on a phone, and closes it on a pick", () => {
    cy.viewport(390, 844);
    cy.visit("/");

    cy.get("header nav[aria-label='Section menu']").should("not.be.visible");
    cy.get("[data-testid=section-menu-button]").should("have.attr", "aria-expanded", "false").click();
    cy.get("[data-testid=section-menu-button]").should("have.attr", "aria-expanded", "true");
    cy.get("header nav[aria-label='Section menu'] a").should("have.length", 9).and("be.visible");

    cy.get("header nav[aria-label='Section menu'] a[href='/install']").click();
    cy.location("pathname").should("eq", "/install");
    cy.get("header nav[aria-label='Section menu']").should("not.be.visible");
  });

  it("closes the section menu on Escape and on a click outside it", () => {
    cy.viewport(390, 844);
    cy.visit("/");

    cy.get("[data-testid=section-menu-button]").click();
    cy.get("body").type("{esc}");
    cy.get("header nav[aria-label='Section menu']").should("not.be.visible");

    cy.get("[data-testid=section-menu-button]").click();
    cy.get("h1").click({ force: true });
    cy.get("header nav[aria-label='Section menu']").should("not.be.visible");
  });

  it("keeps every bar item on one line from 1024px up", () => {
    [1024, 1280].forEach((width) => {
      cy.viewport(width, 800);
      cy.visit("/discussion");
      cy.get("header nav[aria-label=Sections] > ul > li").each(($item) => {
        expect($item[0]!.getBoundingClientRect().height, `${width}px: ${$item.text()}`).to.be.lessThan(30);
      });
      cy.get("header nav[aria-label=Sections]").then(($nav) => {
        cy.get("header .ml-auto").should(($right) => {
          expect($nav[0]!.getBoundingClientRect().right).to.be.at.most($right[0]!.getBoundingClientRect().left);
        });
      });
    });
  });

  it("sets the horizontal logo in the footer's licence line, letters on its baseline", () => {
    cy.viewport(1280, 800);
    cy.visit("/install");
    cy.get("[data-testid=footer-license]")
      .invoke("text")
      .should("match", /Copyright © 2026 Konstantin Gredeskoul, distributed under MIT license\.$/);
    cy.get("[data-testid=footer-license] a")
      .should("have.attr", "href", "https://kig.re")
      .and("have.attr", "rel", "canonical noopener noreferrer")
      .and("have.text", "Konstantin Gredeskoul");
    cy.get("[data-testid=footer-license]").within(() => {
      cy.get("text").should("have.text", "agent-lock");
      cy.get(".brand-mark").should("have.length", 1);
    });
    // The drawing ends where the word does: nothing clipped, and no empty room before "Copyright".
    cy.get("[data-testid=footer-license] text").should(($text) => {
      const word = $text[0]!.getBoundingClientRect();
      const drawing = $text[0]!.closest("svg")!.getBoundingClientRect();
      expect(word.right).to.be.at.most(drawing.right + 0.5);
      expect(drawing.right - word.right).to.be.lessThan(4);
    });
    // The logo's letters sit on the sentence's baseline. An empty inline-block's
    // bottom is the line's baseline; the letters' is 108 of the logo's 160 units down.
    cy.get("[data-testid=footer-license]").should(($p) => {
      const probe = document.createElement("span");
      probe.style.cssText = "display:inline-block;width:0;height:0";
      $p[0]!.append(probe);
      const baseline = probe.getBoundingClientRect().bottom;
      probe.remove();
      const logo = $p.find("text")[0]!.closest("svg")!.getBoundingClientRect();
      expect(logo.top + (logo.height * 108) / 160).to.be.closeTo(baseline, 1);
    });
  });
});
