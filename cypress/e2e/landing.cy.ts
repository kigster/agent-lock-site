import { stubReducedMotion } from "../support/reduced-motion";

const SECTIONS = ["how-it-works", "whats-new", "families", "many-machines", "ruby", "openlanes", "install"];

describe("the landing page", () => {
  beforeEach(() => {
    cy.visit("/");
  });

  it("opens on the headline and the install command", () => {
    cy.get("h1 .sr-only").should("have.text", "lock acquired, conflict avoided");
    cy.get("h1").should("be.visible");
    // The copy fades in once the headline has typed itself (see hero-layout.cy.ts).
    cy.contains("gem install agent-lock", { timeout: 10000 }).should("be.visible");
  });

  it("uses the body ink for the tagline at 40% of the headline size", () => {
    cy.get("[data-testid=hero-tagline]")
      .should("have.prop", "tagName", "H2")
      .and("have.text", "Advisory locks for coding agents")
      .and(($tagline) => expect($tagline.css("color")).to.eq($tagline.closest("body").css("color")))
      .then(($tagline) => {
        cy.get("h1").then(($h1) => {
          const size = (element: Element) => parseFloat(getComputedStyle(element).fontSize);
          expect(size($tagline[0]!) / size($h1[0]!)).to.be.closeTo(0.4, 0.01);
        });
      });
  });

  it("sets each command in black Cairo, in the accent's yellow", () => {
    cy.get("section#commands tbody th")
      .first()
      .should("have.text", "acquire <scope> [intent]")
      .and("have.css", "font-weight", "900")
      .and(($th) => {
        expect(getComputedStyle($th[0]).fontFamily).to.match(/cairo/i);
      });
    cy.get("html").invoke("attr", "data-theme", "dark");
    cy.get("section#commands tbody th").first().should("have.css", "color", "rgb(255, 198, 26)");
  });

  it("has every section the navigation points at", () => {
    SECTIONS.forEach((id) => {
      cy.get(`header nav[aria-label=Sections] a[href="/${id}"]`).should("exist");
      cy.get(`section#${id} h2`).should("exist");
    });
  });

  it("fades to a section picked from the navigation instead of scrolling there", () => {
    cy.viewport(1280, 800);
    cy.get('header nav[aria-label=Sections] a[href="/how-it-works"]').click();

    cy.get("main").should(($main) => {
      expect(parseFloat(getComputedStyle($main[0]).opacity)).to.be.lessThan(1);
    });
    cy.location("pathname").should("eq", "/how-it-works");
    cy.get("main").should("have.css", "opacity", "1");
    cy.get("section#how-it-works").should(($section) => {
      expect($section[0].getBoundingClientRect().top).to.be.within(0, 120);
    });
    cy.focused().should("have.id", "how-it-works");
  });

  it("shows the hero alone on the home page, then the footer", () => {
    cy.visit("/");

    cy.get("main > section:visible").should("have.length", 1).first().should("have.id", "top");
    cy.get("footer", { timeout: 10000 }).should("be.visible");
  });

  it("shows only the picked section, at its own path, then the footer", () => {
    cy.viewport(1280, 800);
    cy.get('header nav[aria-label=Sections] a[href="/install"]').click();

    cy.location("pathname").should("eq", "/install");
    cy.location("hash").should("eq", "");
    cy.get("main > section:visible").should("have.length", 1).first().should("have.id", "install");
    cy.get("footer").should("be.visible");
  });

  it("keeps every section past the first three in a Details menu at the end of the bar", () => {
    cy.viewport(1280, 800);
    cy.get("header nav[aria-label=Sections] > ul > li").should("have.length", 4);
    cy.get("[data-testid=details-menu-button]").should("have.attr", "aria-expanded", "false").click();
    cy.get('ul[aria-label=Details] a').should("have.length", 7).and("be.visible");

    cy.get('ul[aria-label=Details] a[href="/commands"]').click();
    cy.location("pathname").should("eq", "/commands");
    cy.get("ul[aria-label=Details]").should("not.be.visible");
    cy.get("main > section:visible").first().should("have.id", "commands");
  });

  it("sends an address from before the paths, /#install, to /install", () => {
    // After the visit to "/" a bare "/#install" is only a hash change, not a load.
    cy.visit("/?shared=before#install");

    cy.location("pathname").should("eq", "/install");
    cy.location("hash").should("eq", "");
    cy.get("main > section:visible").first().should("have.id", "install");
  });

  it("answers a path that is no page with a 404", () => {
    cy.request({ url: "/no-such-section", failOnStatusCode: false }).its("status").should("eq", 404);
  });

  it("sets a section's heading 40px nearer the top than its foot", () => {
    cy.viewport(1280, 800);
    cy.visit("/many-machines");

    cy.get("section#many-machines").should("have.css", "padding-top", "72px").and("have.css", "padding-bottom", "112px");
  });

  it("opens at a section when its address is visited directly", () => {
    cy.visit("/openlanes");

    cy.get("section#openlanes").should(($section) => {
      expect($section[0].getBoundingClientRect().top).to.be.within(0, 120);
    });
  });

  it("goes back to the section it came from", () => {
    cy.viewport(1280, 800);
    cy.get('header nav[aria-label=Sections] a[href="/how-it-works"]').click();
    cy.location("pathname").should("eq", "/how-it-works");
    cy.get("main").should("have.css", "opacity", "1");
    cy.get('header nav[aria-label=Sections] a[href="/install"]').click();
    cy.location("pathname").should("eq", "/install");

    cy.go("back");
    cy.location("pathname").should("eq", "/how-it-works");
  });

  it("starts a page right under the bar, with no second rule below it", () => {
    cy.viewport(1280, 800);
    cy.get('header nav[aria-label=Sections] a[href="/install"]').click();
    cy.get("main").should("have.css", "opacity", "1");

    cy.get("header").then(($bar) => {
      const bottom = $bar[0].getBoundingClientRect().bottom;
      cy.get("section#install")
        .should("have.css", "border-top-width", "0px")
        .and(($section) => {
          expect($section[0].getBoundingClientRect().top).to.be.closeTo(bottom, 0.6);
        });
    });
  });

  it("draws the bar a shade off the page, on a shadow in the light theme only", () => {
    // The bar is translucent, so its colour is read from the token it is filled with.
    const token = (name: string) => (doc: Document) => {
      const probe = doc.createElement("span");
      probe.style.color = `var(--${name})`;
      doc.body.append(probe);
      const resolved = getComputedStyle(probe).color;
      probe.remove();
      return resolved;
    };

    cy.get("html").invoke("attr", "data-theme", "light");
    cy.document().then(token("bar")).should("eq", "rgb(232, 227, 214)");
    cy.document().then(token("ground")).should("eq", "rgb(251, 248, 238)");
    cy.get("header").should(($bar) => {
      // Ceramic at 30%.
      expect(getComputedStyle($bar[0]).backgroundColor).to.match(/^(rgba\(232, 227, 214, 0\.3\)|color\(srgb 0\.9\d* 0\.8\d* 0\.8\d* \/ 0\.3\))$/);
      expect(getComputedStyle($bar[0]).boxShadow).to.match(/[1-9]\d*(\.\d+)?px/);
    });

    cy.get("html").invoke("attr", "data-theme", "dark");
    cy.document().then(token("bar")).should("eq", "rgb(22, 22, 22)");
    cy.get("header").should(($bar) => {
      expect(getComputedStyle($bar[0]).boxShadow).to.match(/^(none|rgba\(0, 0, 0, 0\).*)$/);
      expect(getComputedStyle($bar[0]).backgroundColor).to.match(/(, 0\.85\)| \/ 0\.85\))$/);
    });
  });

  it("sets the headline in brand red, with a shadow passing through it", () => {
    cy.get("h1").should(($h1) => {
      const style = getComputedStyle($h1[0]);
      expect(style.backgroundImage).to.contain("rgb(224, 36, 43)");
      expect(style.animationName).to.eq("shade");
    });
  });

  it("lays a dark shade under the headline on the light page and none on the dark one", () => {
    cy.get("html").invoke("attr", "data-theme", "light");
    cy.get("#hero-title").should(($h1) => {
      const filter = getComputedStyle($h1[0]).filter;
      expect(filter).to.include("drop-shadow");
      // x, then a downward offset, then the blur. The offset puts the shade under the letters.
      const lengths = (filter.match(/-?\d+(?:\.\d+)?px/g) ?? []).map(parseFloat);
      expect(lengths[1]).to.be.greaterThan(0);
      expect(filter).to.not.match(/rgba?\(\s*0,\s*0,\s*0,\s*0\s*\)/);
    });

    cy.get("html").invoke("attr", "data-theme", "dark");
    cy.get("#hero-title").should(($h1) => {
      const filter = getComputedStyle($h1[0]).filter;
      expect(filter === "none" || /rgba?\(\s*0,\s*0,\s*0,\s*0\s*\)/.test(filter)).to.eq(true);
    });
  });

  it("sets every piece of code at weight 600", () => {
    cy.get('ul[aria-label="Files in acme/shop"] li button span.truncate').last().should("have.css", "font-weight", "600");
    cy.get("pre").each(($pre) => {
      expect($pre.css("font-weight")).to.eq("600");
    });
    cy.get("code.prose-code").first().should("have.css", "font-weight", "600");
  });

  it("jumps without a fade for a visitor who asked for less motion", () => {
    cy.viewport(1280, 800);
    cy.visit("/", {
      onBeforeLoad(win) {
        stubReducedMotion(win);
      },
    });
    cy.get('header nav[aria-label=Sections] a[href="/install"]').click();

    cy.location("pathname").should("eq", "/install");
    cy.get("main").should(($main) => {
      expect($main[0].getAnimations()).to.have.length(0);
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

  it("switches theme both ways and remembers the last choice", () => {
    const toggle = () => cy.get('button[aria-label="Switch between light and dark theme"]').click();
    cy.get("html").should("have.attr", "data-theme", "dark");

    toggle();
    toggle();
    cy.get("html").should("have.attr", "data-theme", "dark");
    cy.reload();
    cy.get("html").should("have.attr", "data-theme", "dark");
    cy.window().its("localStorage").invoke("getItem", "theme").should("eq", "dark");
  });

  it("keeps code dark in the light theme", () => {
    cy.get("html").invoke("attr", "data-theme", "light");

    cy.get("body").should("have.css", "background-color", "rgb(251, 248, 238)");
    cy.get('[role="log"]').parent().should("have.css", "background-color", "rgb(14, 14, 14)");
  });

  it("is almost black in the dark theme, with stars behind the page", () => {
    cy.get("html").invoke("attr", "data-theme", "dark");

    cy.get("body").should("have.css", "background-color", "rgb(6, 6, 6)");
    cy.get("body").should(($body) => {
      const sky = getComputedStyle($body[0], "::before");
      expect(sky.content).to.eq('""');
      expect(sky.animationName).to.eq("twinkle");
    });
  });

  it("draws no stars in the light theme", () => {
    cy.get("html").invoke("attr", "data-theme", "light");

    cy.get("body").should(($body) => {
      expect(getComputedStyle($body[0], "::before").content).to.eq("none");
    });
  });

  it("sends the documentation links to the gem's documentation site", () => {
    cy.contains("a", "Read the documentation").each(($link) => {
      expect($link).to.have.attr("href", "https://kigster.github.io/agent-lock/");
    });
    cy.get('footer a[href="https://kigster.github.io/agent-lock/"]').should("have.text", "Documentation");
  });

  it("sets its body text in Cairo at weight 400", () => {
    cy.get("body").should("have.css", "font-weight", "400");
    cy.get("body").should(($body) => {
      expect($body.css("font-family")).to.match(/cairo/i);
    });
  });

  it("gives a link the 7px corner its halo is drawn with", () => {
    cy.get("a.text-link").first().should("have.css", "border-radius", "7px");
  });

  it("sets a link that stands alone larger and heavier than body text", () => {
    cy.contains("a.text-link", "Read the documentation").should(($link) => {
      const style = getComputedStyle($link[0]);
      const body = parseFloat(getComputedStyle($link[0].ownerDocument.body).fontSize);

      expect(parseFloat(style.fontSize)).to.be.greaterThan(body);
      expect(style.fontWeight).to.eq("600");
    });
  });

  it("opens every link that leaves the site in a new tab", () => {
    cy.get('a[href^="http"]').should("have.length.greaterThan", 6);
    cy.get('a[href^="http"]').each(($link) => {
      expect($link).to.have.attr("target", "_blank");
      expect($link.attr("rel")).to.contain("noopener");
    });
    cy.get('a[href^="#"], a[href^="/"]').each(($link) => {
      expect($link).not.to.have.attr("target");
    });
  });

  it("links out to the source, the docs and OpenLanes", () => {
    ["https://github.com/kigster/agent-lock", "https://kigster.github.io/agent-lock/", "https://openlanes.ai"].forEach(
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

  describe("section headings and ledes", () => {
    const PAGES = ["how-it-works", "families", "many-machines", "openlanes", "document", "ruby", "commands", "install", "discussion"];

    it("run the content's full width on every page, and wrap only where it ends", () => {
      cy.viewport(1440, 900);
      PAGES.forEach((page) => {
        cy.visit(`/${page}`);
        cy.get(`section#${page} > div`).then(($container) => {
          const box = $container[0]!;
          const style = getComputedStyle(box);
          const content = box.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
          cy.get(`section#${page} h2#${page}-title`).parent().should(($block) => {
            expect($block[0]!.getBoundingClientRect().width, page).to.be.closeTo(content, 1);
          });
        });
      });
    });

    it("sets the How it works heading on one line when the window is wide", () => {
      cy.viewport(1440, 900);
      cy.visit("/how-it-works");
      cy.get("h2#how-it-works-title").should(($h2) => {
        const lineHeight = parseFloat(getComputedStyle($h2[0]!).lineHeight);
        expect($h2[0]!.getBoundingClientRect().height).to.be.lessThan(lineHeight * 1.5);
      });
    });
  });
});
