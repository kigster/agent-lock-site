// The hero: a headline as wide as the content, with the copy under it. On the
// first visit the copy waits for the headline's check mark, then fades in one
// block after another, 200ms apart, and never again on that visit.
const REVEALS = "section#top .reveal, footer.reveal";
const opacity = ($el: JQuery<HTMLElement>) => parseFloat(getComputedStyle($el[0]!).opacity);

describe("the hero layout", () => {
  [1149, 1150, 1440].forEach((width) => {
    it(`spans the headline across the content and sets the copy under it at ${width}px`, () => {
      cy.viewport(width, 900);
      cy.visit("/");

      cy.get("section#top h1").then(($h1) => {
        const headline = $h1[0]!.getBoundingClientRect();
        const container = $h1[0]!.parentElement!;
        const style = getComputedStyle(container);
        const content = container.getBoundingClientRect().width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
        expect(headline.width).to.be.closeTo(content, 1);
        cy.get("section#top .text-lede").should(($lede) => {
          expect($lede[0]!.getBoundingClientRect().top).to.be.at.least(headline.bottom);
        });
        // 72px over the tagline: 40 more than the 32 it had. (The headline's box runs
        // past its margin to leave its descenders room, so measure the margin, not the gap.)
        cy.get("[data-testid=hero-tagline]").parent().should("have.css", "margin-top", "72px");
      });
    });
  });
});

describe("the hero's opening", () => {
  it("holds the copy and the footer back until the headline's check mark, then lets them in", () => {
    cy.clock();
    cy.visit("/");

    cy.get("html").should("have.attr", "data-intro", "pending");
    cy.get(REVEALS).should("have.length", 7).each(($el) => expect(opacity($el)).to.eq(0));

    // The headline starts typing when React hydrates, in real time the fake clock does not move.
    cy.get("[data-headline-typing] > span").first().should(($line) => {
      expect(Object.keys($line[0]!).some((key) => key.startsWith("__reactFiber"))).to.eq(true);
    });
    cy.tick(1);
    cy.tick(2000);
    cy.get("html").should("have.attr", "data-intro", "pending");
    cy.tick(3000);
    cy.get("[data-checked=true]").should("exist");
    cy.get("html").should("have.attr", "data-intro", "done");
  });

  it("fades the blocks in 200ms apart, in order, ending with the footer", () => {
    cy.visit("/");

    cy.get(REVEALS).then(($els) => {
      const delays = [...$els].map((el) => getComputedStyle(el).getPropertyValue("--reveal").trim());
      expect(delays).to.deep.eq(["0", "1", "2", "3", "4", "5", "6"]);
    });
    cy.get("html", { timeout: 10000 }).should("have.attr", "data-intro", "done");
    cy.get("section#top h2.reveal").should("have.css", "transition-delay", "0s");
    cy.get("footer.reveal").should("have.css", "transition-delay", "1.2s");
    cy.get("footer.reveal", { timeout: 6000 }).should(($el) => expect(opacity($el)).to.eq(1));
  });

  it("plays only once: back on the hero page, nothing waits or fades", () => {
    cy.viewport(1280, 800);
    cy.visit("/");
    cy.get("html", { timeout: 10000 }).should("have.attr", "data-intro", "done");
    cy.get('header nav[aria-label=Sections] a[href="/install"]').click();
    cy.get("header a[aria-label^='agent-lock']").click();

    cy.location("pathname").should("eq", "/");
    cy.get("html").should("have.attr", "data-intro", "done");
    cy.get("section#top h2.reveal").should(($el) => expect(opacity($el)).to.eq(1));
  });

  it("holds nothing back when the visit starts on another page", () => {
    cy.visit("/install");

    cy.get("html").should("not.have.attr", "data-intro");
    cy.get("footer").should(($el) => expect(opacity($el)).to.eq(1));
  });

  it("holds nothing back when less motion is asked for", () => {
    cy.visit("/", {
      onBeforeLoad(win) {
        const real = win.matchMedia.bind(win);
        cy.stub(win, "matchMedia").callsFake((query: string) =>
          query.includes("prefers-reduced-motion") ? ({ ...real(query), matches: true } as MediaQueryList) : real(query),
        );
      },
    });

    cy.get("html").should("not.have.attr", "data-intro");
    cy.get("section#top h2.reveal").should(($el) => expect(opacity($el)).to.eq(1));
  });
});

describe("the theme", () => {
  it("opens dark, whatever the system prefers", () => {
    cy.visit("/", { onBeforeLoad: (win) => win.localStorage.removeItem("theme") });

    cy.get("html").should("have.attr", "data-theme", "dark");
  });

  it("remembers light once picked, and opens light from then on", () => {
    cy.visit("/", { onBeforeLoad: (win) => win.localStorage.removeItem("theme") });
    cy.get('button[aria-label="Switch between light and dark theme"]').click();

    cy.get("html").should("have.attr", "data-theme", "light");
    cy.window().its("localStorage").invoke("getItem", "theme").should("eq", "light");
    cy.reload();
    cy.get("html").should("have.attr", "data-theme", "light");
  });
});
