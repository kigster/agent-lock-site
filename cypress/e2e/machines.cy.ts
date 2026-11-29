import { stubReducedMotion } from "../support/reduced-motion";

const FLOW = '[data-testid="machines-flow"]';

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
    cy.visit("/");
    cy.tick(10_000);
    flow().should("have.attr", "data-step", "1");

    onScreen();
    moving();
    cy.tick(2600);
    flow().should("have.attr", "data-step", "2");
    cy.get('[data-terminal="m1"]').should("contain", "ACQUIRED lib/billing/**  (holder: luke-backend)");
    cy.get('[data-node="redis"]').should("have.attr", "data-holder", "luke-backend");
  });

  it("holds still while pointed at, and moves on once let go", () => {
    cy.clock();
    cy.visit("/");
    onScreen();

    moving();
    // React builds pointer enter and leave from over and out events.
    cy.get('[data-layout="wide"]').trigger("pointerover");
    moving(false);
    cy.tick(10_000);
    flow().should("have.attr", "data-step", "1");

    cy.document().then((doc) => {
      cy.get('[data-layout="wide"]').trigger("pointerout", { relatedTarget: doc.body });
    });
    moving();
    cy.tick(2600);
    flow().should("have.attr", "data-step", "2");
  });

  it("steps by hand, pauses, and wraps round", () => {
    cy.clock();
    cy.visit("/");
    onScreen();

    cy.get('[aria-label="Previous step"]').click();
    flow().should("have.attr", "data-step", "9");
    cy.contains("button", "Play").should("exist");
    cy.tick(20_000);
    flow().should("have.attr", "data-step", "9");

    cy.get('[aria-label="Next step"]').click();
    flow().should("have.attr", "data-step", "1");
    cy.get('[data-testid="step-count"]').should("have.text", "1 / 9");

    cy.contains("button", "Play").click();
    cy.contains("button", "Pause").should("exist");
    moving();
    cy.tick(2600);
    flow().should("have.attr", "data-step", "2");
  });

  it("shows Machine 2 the one lock, refuses it, and grants it once released", () => {
    cy.visit("/");
    onScreen();
    cy.get('[aria-label="Next step"]').click().click().click();

    flow().should("have.attr", "data-step", "4");
    cy.get('[data-terminal="m2"]')
      .should("contain", "luke-backend")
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
    cy.visit("/");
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
      cy.visit("/");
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

  it("is a numbered storyboard for a visitor who asked for less motion", () => {
    cy.visit("/", { onBeforeLoad: stubReducedMotion });
    onScreen();

    flow().should("have.attr", "data-still", "true").and("have.attr", "data-step", "all");
    cy.get(`${FLOW} ol li`).should("have.length", 9).first().should("contain", "❶");
    cy.get('[aria-label="Next step"]').should("not.exist");
    cy.get('[data-layout="wide"] [data-edge="m1>redis"]').should("contain", "❶❽");
    cy.get('[data-terminal="m2"]').should("contain", "(holder: harness)");
  });
});
