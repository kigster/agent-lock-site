import { stubReducedMotion } from "../support/reduced-motion";

const FLOW = '[data-testid="machines-flow"]';
const PLAY_PAUSE = '[data-testid="play-pause"]';

// Step 1's 2600 ms, at the pace it plays at (PACE, 0.5).
const FIRST_STEP = 1300;

function flow() {
  return cy.get(FLOW);
}

function onScreen() {
  cy.get(FLOW).scrollIntoView({ duration: 0, offset: { top: -80, left: 0 } });
}

// The figure learns it is on screen from an observer, after the scroll.
function moving(on = true) {
  flow().should("have.attr", "data-moving", String(on));
}

describe("the machines animation", () => {
  beforeEach(() => {
    cy.viewport(1280, 900);
  });

  it("plays by itself once on screen, one step at a time", () => {
    cy.clock();
    cy.visit("/how-it-works");
    cy.tick(10_000);
    flow().should("have.attr", "data-step", "1");

    onScreen();
    moving();
    cy.tick(FIRST_STEP);
    flow().should("have.attr", "data-step", "2");
    cy.get('[data-terminal="m1"]').should("contain", "ACQUIRED lib/billing/**  (holder: backend-builder)");
    cy.get('[data-node="redis"]').should("have.attr", "data-holder", "backend-builder");
  });

  it("plays on under the pointer, and stops and starts from the corner button", () => {
    cy.clock();
    cy.visit("/how-it-works");
    onScreen();

    moving();
    // React builds pointer enter from an over event; pointing no longer holds the story.
    cy.get('[data-layout="wide"]').trigger("pointerover");
    moving();

    cy.get(PLAY_PAUSE).should("have.attr", "aria-label", "Pause the animation").click();
    moving(false);
    cy.tick(20_000);
    flow().should("have.attr", "data-step", "1");

    cy.get(PLAY_PAUSE).should("have.attr", "aria-label", "Play the animation").click();
    moving();
    cy.tick(FIRST_STEP);
    flow().should("have.attr", "data-step", "2");
  });

  it("says what the step means in a full-width pill under the tabs, in its colour, at weight 600", () => {
    cy.viewport(1280, 800);
    cy.visit("/how-it-works");
    onScreen();

    cy.get("[data-testid=machines-caption]")
      .should("have.css", "font-weight", "600")
      .and("have.attr", "data-tone", "go")
      .and(($pill) => {
        const pill = $pill[0]!.getBoundingClientRect();
        const figure = $pill[0]!.closest("figure")!.getBoundingClientRect();
        const tabs = Cypress.$("[role=tablist]")[0]!.getBoundingClientRect();
        expect(pill.width).to.be.closeTo(figure.width, 1);
        expect(pill.top).to.be.greaterThan(tabs.bottom);
      });
  });

  it("sets the three boxes a shade off their plate, on a shadow in the light theme only", () => {
    cy.visit("/how-it-works");
    const rects = () => cy.get("[data-node] > rect:visible");

    cy.get("html").invoke("attr", "data-theme", "light");
    rects().should("have.length", 3).each(($rect) => {
      expect(getComputedStyle($rect[0]!).fill).to.eq("rgb(244, 244, 244)");
      const filter = $rect[0]!.ownerDocument.querySelector($rect.attr("filter")!.slice(4, -1))!;
      const drop = filter.querySelector("feDropShadow")!;
      expect([drop.getAttribute("dx"), drop.getAttribute("dy"), drop.getAttribute("stdDeviation")]).to.deep.eq(["0", "10", "10"]);
      expect(getComputedStyle(drop).floodColor).to.eq("rgba(0, 0, 0, 0.5)");
      // Room all round, so no side of the shadow is cut.
      expect(filter.getAttribute("x")).to.eq("-25%");
    });

    cy.get("html").invoke("attr", "data-theme", "dark");
    rects().each(($rect) => {
      expect(getComputedStyle($rect[0]!).fill).to.eq("rgb(16, 16, 16)");
      const drop = $rect[0]!.ownerDocument.querySelector(`${$rect.attr("filter")!.slice(4, -1)} feDropShadow`)!;
      expect(getComputedStyle(drop).floodColor).to.eq("rgba(0, 0, 0, 0)");
    });
  });

  it("ends the tabs' row with the pause button: red while it plays, green while it waits", () => {
    cy.viewport(1280, 800);
    cy.visit("/how-it-works");
    onScreen();

    cy.get(PLAY_PAUSE).then(($button) => {
      const button = $button[0]!.getBoundingClientRect();
      const row = $button[0]!.parentElement!.getBoundingClientRect();
      const tab = Cypress.$("[role=tab]").first()[0]!.getBoundingClientRect();
      expect(row.right - button.right).to.be.within(0, 1);
      expect(button.top).to.be.closeTo(tab.top, 1);
      expect(button.height).to.be.closeTo(tab.height, 1);
      expect(button.bottom).to.be.lessThan(Cypress.$("[data-testid=machines-caption]")[0]!.getBoundingClientRect().top);
    });
    cy.get(PLAY_PAUSE).should("have.css", "border-color", "rgb(224, 36, 43)").and("have.css", "font-weight", "600");
    cy.get(PLAY_PAUSE).click().should("have.attr", "aria-label", "Play the animation");
    cy.get("html").invoke("attr", "data-theme", "light");
    cy.get(PLAY_PAUSE).should("have.css", "border-color", "rgb(23, 122, 67)");
  });

  it("steps by hand, pauses, and wraps round", () => {
    cy.clock();
    cy.visit("/how-it-works");
    onScreen();

    cy.get('[aria-label="Previous step"]').click();
    flow().should("have.attr", "data-step", "9");
    cy.get(PLAY_PAUSE).should("have.attr", "aria-label", "Play the animation");
    cy.tick(20_000);
    flow().should("have.attr", "data-step", "9");

    cy.get('[aria-label="Next step"]').click();
    flow().should("have.attr", "data-step", "1");
    cy.get('[data-testid="step-count"]').should("have.text", "1 / 9");

    cy.get(PLAY_PAUSE).click();
    cy.get(PLAY_PAUSE).should("have.attr", "aria-label", "Pause the animation");
    moving();
    cy.tick(FIRST_STEP);
    flow().should("have.attr", "data-step", "2");
  });

  it("shows Machine 2 the one lock, refuses it, and grants it once released", () => {
    cy.visit("/how-it-works");
    onScreen();
    cy.get('[aria-label="Next step"]').click().click().click();

    flow().should("have.attr", "data-step", "4");
    cy.get('[data-terminal="m2"]')
      .should("contain", "backend-builder")
      .and("contain", "unknown")
      .and("contain", "# main on turing-laptop");

    cy.get('[aria-label="Next step"]').click().click();
    cy.get('[data-testid="machines-caption"]').should("have.attr", "data-tone", "alarm").and("contain", "Refused at once");
    cy.get('[data-terminal="m2"]').should("contain", "REFUSED, do not write here");
    cy.get('[data-node="m2"] [data-badge]').should("have.attr", "data-badge", "refused, try 1");

    cy.get('[aria-label="Next step"]').click().click().click();
    cy.get('[data-testid="machines-caption"]').should("have.attr", "data-tone", "go").and("contain", "ACQUIRED");
    cy.get('[data-terminal="m2"]').should("contain", "ACQUIRED lib/billing/**  (holder: harness)");
    cy.get('[data-node="redis"]').should("have.attr", "data-holder", "harness");
  });

  it("lights only the current step's arrow, numbered with its dingbat", () => {
    cy.visit("/how-it-works");
    onScreen();
    cy.get('[aria-label="Next step"]').click();

    cy.get('[data-layout="wide"] [data-lit="true"]').should("have.length", 1).and("contain", "❷ ACQUIRED");
  });

  it("fits the show repo table on a laptop, and never scrolls the page sideways", () => {
    for (const [width, height] of [
      [1280, 900],
      [375, 812],
    ] as const) {
      cy.viewport(width, height);
      cy.visit("/how-it-works");
      onScreen();
      cy.get('[aria-label="Next step"]').click().click().click();
      cy.get('[data-terminal="m2"]').should("contain", "Release");
      cy.document().then((doc) => {
        expect(doc.documentElement.scrollWidth).to.be.at.most(width);
      });
      // On a laptop the table fits its terminal outright. On a phone the font
      // stops shrinking at a size still readable, and the terminal scrolls.
      if (width >= 1024) {
        cy.get('[data-terminal="m2"] [role="log"]').should(($log) => {
          expect($log[0]!.scrollWidth).to.be.at.most($log[0]!.clientWidth + 1);
        });
      }
    }
  });

  it("lights each act's tab as its first step starts", () => {
    cy.clock();
    cy.visit("/how-it-works");
    onScreen();
    moving();

    const selected = (act: string) => cy.get(`${FLOW} [role=tab][data-act="${act}"]`).should("have.attr", "aria-selected", "true");
    cy.get(`${FLOW} [role=tab]`).should("have.length", 3);
    selected("claim");
    cy.tick(FIRST_STEP);
    flow().should("have.attr", "data-step", "2");
    selected("claim");

    // Step 2 holds for its own 3000 ms at the same pace, then step 3 opens the second act.
    cy.tick(1500);
    flow().should("have.attr", "data-step", "3");
    selected("refused");
  });

  it("jumps to an act's first step when its tab is picked, and plays on", () => {
    cy.visit("/how-it-works");
    onScreen();

    cy.get(`${FLOW} [role=tab][data-act="hand-over"]`).click();
    flow().should("have.attr", "data-step", "8");
    cy.get(`${FLOW} [role=tab][data-act="hand-over"]`).should("have.attr", "aria-selected", "true");
    cy.get(PLAY_PAUSE).should("have.attr", "aria-label", "Pause the animation");

    cy.focused().type("{rightarrow}");
    flow().should("have.attr", "data-step", "1");
    cy.focused().should("have.attr", "data-act", "claim");
  });

  it("is a numbered storyboard for a visitor who asked for less motion", () => {
    cy.visit("/how-it-works", { onBeforeLoad: stubReducedMotion });
    onScreen();

    flow().should("have.attr", "data-still", "true").and("have.attr", "data-step", "all");
    cy.get(`${FLOW} ol li`).should("have.length", 9).first().should("contain", "❶");
    cy.get('[aria-label="Next step"]').should("not.exist");
    cy.get(`${FLOW} [role=tab]`).should("not.exist");
    cy.get(PLAY_PAUSE).should("not.exist");
    cy.get('[data-layout="wide"] [data-edge="m1>redis"]').should("contain", "❶❽");
    cy.get('[data-terminal="m2"]').should("contain", "(holder: harness)");
  });
});
