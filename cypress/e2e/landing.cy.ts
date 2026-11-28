const SECTIONS = ["refusal", "families", "machines", "ruby", "openlanes", "install"];

describe("the landing page", () => {
  beforeEach(() => {
    cy.visit("/");
  });

  it("opens on the headline and the install command", () => {
    cy.get("h1 .sr-only").should("have.text", "lock acquired, conflict avoided");
    cy.get("h1").should("be.visible");
    cy.contains("gem install agent-lock").should("be.visible");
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
      cy.get(`header nav a[href="#${id}"]`).should("exist");
      cy.get(`section#${id} h2`).should("exist");
    });
  });

  it("fades to a section picked from the navigation instead of scrolling there", () => {
    cy.viewport(1280, 800);
    cy.get('header nav a[href="#machines"]').click();

    cy.get("main").should(($main) => {
      expect(parseFloat(getComputedStyle($main[0]).opacity)).to.be.lessThan(1);
    });
    cy.location("hash").should("eq", "#machines");
    cy.get("main").should("have.css", "opacity", "1");
    cy.get("section#machines").should(($section) => {
      expect($section[0].getBoundingClientRect().top).to.be.within(0, 120);
    });
    cy.focused().should("have.id", "machines");
  });

  it("opens at a section when its address is visited directly", () => {
    cy.visit("/#openlanes");

    cy.get("section#openlanes").should(($section) => {
      expect($section[0].getBoundingClientRect().top).to.be.within(0, 120);
    });
  });

  it("goes back to the section it came from", () => {
    cy.viewport(1280, 800);
    cy.get('header nav a[href="#refusal"]').click();
    cy.location("hash").should("eq", "#refusal");
    cy.get("main").should("have.css", "opacity", "1");
    cy.get('header nav a[href="#install"]').click();
    cy.location("hash").should("eq", "#install");

    cy.go("back");
    cy.location("hash").should("eq", "#refusal");
  });

  it("lands a section with its rule under the bar, not as a second line below it", () => {
    cy.viewport(1280, 800);
    cy.get('header nav a[href="#families"]').click();
    cy.get("main").should("have.css", "opacity", "1");

    cy.get("header").then(($bar) => {
      const bottom = $bar[0].getBoundingClientRect().bottom;
      cy.get("section#families").should(($section) => {
        expect($section[0].getBoundingClientRect().top).to.be.closeTo(bottom - 1, 0.6);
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
    cy.document().then(token("bar")).should("eq", "rgb(226, 226, 226)");
    cy.get("header").should(($bar) => {
      expect(getComputedStyle($bar[0]).backgroundColor).to.not.eq("rgba(0, 0, 0, 0)");
      expect(getComputedStyle($bar[0]).boxShadow).to.match(/[1-9]\d*(\.\d+)?px/);
    });

    cy.get("html").invoke("attr", "data-theme", "dark");
    cy.document().then(token("bar")).should("eq", "rgb(22, 22, 22)");
    cy.get("header").should(($bar) => {
      expect(getComputedStyle($bar[0]).boxShadow).to.match(/^(none|rgba\(0, 0, 0, 0\).*)$/);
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
        const real = win.matchMedia.bind(win);
        cy.stub(win, "matchMedia").callsFake((query: string) =>
          query.includes("prefers-reduced-motion") ? { ...real(query), matches: true } : real(query),
        );
      },
    });
    cy.get('header nav a[href="#install"]').click();

    cy.location("hash").should("eq", "#install");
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

    cy.get("body").should("have.css", "background-color", "rgb(240, 240, 240)");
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
});
