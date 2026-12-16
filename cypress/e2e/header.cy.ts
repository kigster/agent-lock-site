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
    cy.get("header nav[aria-label='Section menu'] a").should("have.length", 10).and("be.visible");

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

  it("gives every button on the right of the bar one height", () => {
    // Wide: Demo, the version, GitHub, the theme switch. Narrow: the menu joins them.
    ([
      [1440, 4],
      [700, 5],
    ] as const).forEach(([width, count]) => {
      cy.viewport(width, 800);
      cy.visit("/install");
      cy.get("header .ml-auto")
        .children(":visible")
        .should("have.length", count)
        .should(($buttons) => {
          const heights = [...$buttons].map((button) => button.getBoundingClientRect().height);
          const tops = [...$buttons].map((button) => button.getBoundingClientRect().top);
          expect(new Set(heights).size, `${width}px heights ${heights.join(", ")}`).to.eq(1);
          expect(new Set(tops).size, `${width}px tops ${tops.join(", ")}`).to.eq(1);
        });
    });
  });

  describe("the current page on the bar", () => {
    const BAR = "header nav[aria-label=Sections]";
    const hydrated = () =>
      cy.get(`${BAR} a[href='/install']`).should(($link) => {
        expect(Object.keys($link[0]!).some((key) => key.startsWith("__reactProps"))).to.eq(true);
      });
    const lit = ($el: JQuery<HTMLElement>) => {
      const style = getComputedStyle($el[0]!);
      // The prose link's hover: brighter yellow, a ring and a halo, and a triangle below.
      expect(style.color, "colour").to.eq("rgb(255, 228, 92)");
      expect(style.boxShadow, "ring and halo").to.match(/0px 0px 0px 1px/);
      const triangle = getComputedStyle($el[0]!, "::after");
      expect(triangle.content, "triangle").to.eq('""');
      expect(triangle.borderTopColor, "triangle colour").to.eq("rgb(255, 198, 26)");
      expect(parseFloat(triangle.borderTopWidth), "triangle size").to.eq(6);
    };
    const unlit = ($el: JQuery<HTMLElement>) => {
      expect(getComputedStyle($el[0]!).boxShadow).to.eq("none");
      expect(getComputedStyle($el[0]!, "::after").content).to.eq("none");
    };

    beforeEach(() => cy.viewport(1440, 900));

    it("lights the item for the page on show, and only that one", () => {
      cy.visit("/install");
      hydrated();
      cy.get(`${BAR} a[href='/install']`).should("have.attr", "aria-current", "page");
      cy.get(`${BAR} a[href='/install']`).should(lit);
      cy.get(`${BAR} a[href='/how-it-works']`).should("not.have.attr", "aria-current");
      cy.get(`${BAR} a[href='/how-it-works']`).should(unlit);
      cy.get("[data-testid=details-menu-button]").should(unlit);
    });

    it("glues the triangle to the bottom of the item, centred under it", () => {
      cy.visit("/install");
      hydrated();
      cy.get(`${BAR} a[href='/install']`).should(($link) => {
        const box = $link[0]!.getBoundingClientRect();
        const triangle = getComputedStyle($link[0]!, "::after");
        expect(parseFloat(triangle.top)).to.be.closeTo(box.height + 1, 0.1);
        expect(parseFloat(triangle.left)).to.be.closeTo(box.width / 2, 0.1);
      });
    });

    it("follows a pick and Back", () => {
      cy.visit("/install");
      hydrated();
      cy.get(`${BAR} a[href='/how-it-works']`).click();
      cy.get(`${BAR} a[href='/how-it-works']`).should("have.attr", "aria-current", "page");
      cy.get(`${BAR} a[href='/how-it-works']`).should(lit);
      cy.get(`${BAR} a[href='/install']`).should("not.have.attr", "aria-current");
      cy.go("back");
      cy.get(`${BAR} a[href='/install']`).should("have.attr", "aria-current", "page");
    });

    it("lights Details for a page behind it, and the page's item inside it", () => {
      cy.visit("/document");
      hydrated();
      cy.get("[data-testid=details-menu-button]").should("have.attr", "data-current");
      cy.get("[data-testid=details-menu-button]").should(lit);
      cy.get("[data-testid=details-menu-button]").click();
      cy.get(`${BAR} ul[aria-label=Details] a[href='/document']`).should("have.attr", "aria-current", "page");
    });

    it("lights nothing on the home page", () => {
      cy.visit("/");
      hydrated();
      cy.get("header [aria-current], header [data-current]").should("not.exist");
    });
  });

  describe("the order of the bar", () => {
    it("lists How it works, Installation, User Comments, then Details, 30px after the logo", () => {
      cy.viewport(1440, 900);
      cy.visit("/");
      cy.get("header nav[aria-label=Sections] > ul > li").then(($items) => {
        expect([...$items].map((item) => item.innerText.trim())).to.deep.eq(["How it works", "Installation", "User Comments", "Details"]);
      });
      cy.get("header .brand-logo text").then(($word) => {
        const wordEnd = $word[0]!.getBoundingClientRect().right;
        cy.get("header nav[aria-label=Sections] a[href='/how-it-works']").should(($link) => {
          const range = document.createRange();
          range.selectNodeContents($link[0]!);
          expect(range.getBoundingClientRect().left - wordEnd).to.be.closeTo(30, 3);
        });
      });
    });

    it("orders the Details menu as asked", () => {
      cy.viewport(1440, 900);
      cy.visit("/");
      cy.get("[data-testid=details-menu-button]").click();
      cy.get("ul[aria-label=Details] a").then(($links) => {
        expect([...$links].map((link) => link.getAttribute("href"))).to.deep.eq([
          "/whats-new", "/many-machines", "/families", "/commands", "/ruby", "/document", "/openlanes",
        ]);
      });
    });
  });

  describe("the footer", () => {
    [[1440, 900], [390, 844]].forEach(([width, height]) => {
      it(`centres the licence line and the links on the page at ${width}px`, () => {
        cy.viewport(width, height);
        cy.visit("/install");
        cy.get("footer").scrollIntoView();
        const centred = ($el: JQuery<HTMLElement>) => {
          // The text itself, not its box, which may span the row.
          const range = document.createRange();
          range.selectNodeContents($el[0]!);
          const box = range.getBoundingClientRect();
          // The page's centre, inside the scrollbar.
          const middle = $el[0]!.ownerDocument.documentElement.clientWidth / 2;
          expect((box.left + box.right) / 2).to.be.closeTo(middle, 2);
        };
        cy.get("[data-testid=footer-license]").should(centred);
        cy.get("footer nav[aria-label='Project links'] ul").should(centred);
      });
    });
  });
});
