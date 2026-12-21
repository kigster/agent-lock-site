// The Demo button and its overlay: a dark sheet, a centred title, the
// terminal recording under it, and a close button in the top right corner.
// Clicked before React hydrates it, the button does nothing, so wait for its props first.
const OPEN = () =>
  cy
    .get("[data-testid=demo-button]")
    .should(($button) => {
      expect(Object.keys($button[0]!).some((key) => key.startsWith("__reactProps"))).to.eq(true);
    })
    .click();
const rect = ($el: JQuery<HTMLElement>) => $el[0]!.getBoundingClientRect();

// Trusted input, through Chrome's DevTools protocol. A <dialog> closes on
// Escape only for a key the browser itself saw, and :hover needs a real pointer.
const cdp = (command: string, params: Record<string, unknown>) =>
  Cypress.automation("remote:debugger:protocol", { command, params });
// The page runs in Cypress's iframe, scaled to fit the runner, and the protocol
// takes coordinates in the runner's window.
const realMouse = (x: number, y: number) => {
  const frame = window.top!.document.querySelector("iframe.aut-iframe")!.getBoundingClientRect();
  const aut = window.top!.document.querySelector<HTMLIFrameElement>("iframe.aut-iframe")!.contentWindow!;
  const scale = frame.width / aut.innerWidth;
  return cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x: frame.left + x * scale, y: frame.top + y * scale });
};
const realKey = (key: string) =>
  cy.then(() =>
    cdp("Input.dispatchKeyEvent", { type: "keyDown", key, code: key, windowsVirtualKeyCode: 27 }).then(() =>
      cdp("Input.dispatchKeyEvent", { type: "keyUp", key, code: key, windowsVirtualKeyCode: 27 }),
    ),
  );

describe("the demo overlay", () => {
  beforeEach(() => {
    cy.intercept("GET", "/demos/alock-demo-01.gif").as("gif");
  });

  it("sits on the right of the bar, and fetches nothing until it is opened", () => {
    cy.viewport(1280, 800);
    cy.visit("/install");
    cy.get("header .ml-auto [data-testid=demo-button]").should("have.text", "Demo").and("be.visible");
    cy.get("[data-testid=demo-overlay]").should("not.exist");
    cy.get("@gif.all").should("have.length", 0);
  });

  it("covers the window in an opaque dark sheet, in the light theme too", () => {
    cy.viewport(1280, 800);
    cy.visit("/install", { onBeforeLoad: (win) => win.localStorage.setItem("theme", "light") });
    OPEN();
    cy.get("[data-testid=demo-overlay]")
      .should("be.visible")
      .and(($sheet) => {
        expect(getComputedStyle($sheet[0]!).backgroundColor).to.eq("rgb(6, 6, 6)");
        expect(($sheet[0] as HTMLDialogElement).open).to.eq(true);
        const box = rect($sheet);
        expect([box.left, box.top, box.width, box.height]).to.deep.eq([0, 0, 1280, 800]);
      });
    cy.get("html").should("have.css", "overflow", "hidden");
  });

  it("isolates playback from the sticky header and animated sky on Many Machines", () => {
    cy.visit("/many-machines", { onBeforeLoad: (win) => win.localStorage.setItem("theme", "dark") });
    OPEN();
    cy.get("body > .demo-overlay[open]").should("have.css", "background-color", "rgb(6, 6, 6)");
    cy.get(".demo-gif").should(($image) => expect(($image[0] as HTMLImageElement).naturalWidth).to.be.greaterThan(0));
    cy.get(".top-bar").should("have.css", "backdrop-filter", "none");
    cy.get("body").should(($body) => {
      for (const layer of ["::before", "::after"]) {
        expect(getComputedStyle($body[0]!, layer).animationPlayState).to.eq("paused");
      }
    });
    cy.get(".demo-close").click();
    cy.get(".demo-overlay").should("not.exist");
    cy.get(".top-bar").should("not.have.css", "backdrop-filter", "none");
    cy.get("body").should(($body) => {
      expect(getComputedStyle($body[0]!, "::before").animationPlayState).to.eq("running");
    });
    cy.location("pathname").should("eq", "/many-machines");
  });

  it("sets the title 13% down, centred, and the recording 7% under it, as wide as the window allows", () => {
    cy.viewport(1000, 1400);
    cy.visit("/install");
    OPEN();
    cy.get("#demo-title")
      .should("have.text", "Demo of Using alock in Terminal")
      .and("match", "h1")
      .then(($title) => {
        const title = rect($title);
        expect(title.top).to.be.closeTo(1400 * 0.13, 1);
        cy.get(".demo-gif").should(($gif) => {
          const gif = rect($gif);
          expect(gif.top - title.bottom).to.be.closeTo(1400 * 0.07, 1);
          // A 3% gutter either side: 940 wide in a 1000px window, and centred under the title.
          expect(gif.width).to.be.closeTo(940, 1);
          expect(gif.left).to.be.closeTo(30, 1);
          expect(gif.height / gif.width).to.be.closeTo(820 / 1400, 0.01);
          expect((title.left + title.right) / 2).to.be.closeTo(500, 2);
        });
      });
    cy.wait("@gif");
  });

  it("never shows the recording wider than 1400px", () => {
    cy.viewport(2560, 1600);
    cy.visit("/install");
    OPEN();
    cy.get(".demo-gif").should(($gif) => {
      // The picture inside the frame, at its own size.
      expect($gif[0]!.clientWidth).to.eq(1400);
      expect((rect($gif).left + rect($gif).right) / 2).to.be.closeTo(1280, 1);
    });
  });

  it("fills the height of a short window, so all of the recording stays on screen", () => {
    cy.viewport(1440, 800);
    cy.visit("/install");
    OPEN();
    cy.get(".demo-gif").should(($gif) => {
      const gif = rect($gif);
      // Down to the 3% gutter at the bottom, and no further.
      expect(gif.bottom).to.be.closeTo(800 * 0.97, 1);
      expect(gif.width).to.be.lessThan(1440 * 0.94);
      expect(gif.height / gif.width).to.be.closeTo(820 / 1400, 0.01);
    });
  });

  it("puts a large yellow square in the top right corner that glows under the pointer", () => {
    cy.viewport(1280, 800);
    cy.visit("/install");
    OPEN();
    cy.get(".demo-close")
      .should("have.attr", "aria-label", "Close the demo")
      .and("have.css", "color", "rgb(255, 198, 26)")
      .and("have.css", "border-top-color", "rgb(255, 198, 26)")
      .and(($close) => {
        const box = rect($close);
        expect(box.width).to.be.at.least(48);
        expect(box.width).to.be.closeTo(box.height, 0.5);
        expect(1280 - box.right).to.be.closeTo(16, 1);
        expect(box.top).to.be.closeTo(16, 1);
      });
    // A real pointer, through Chrome's DevTools protocol: Cypress's own events never set :hover.
    // At rest it does not glow, not even right after the overlay opens.
    cy.get(".demo-close").should("have.css", "box-shadow", "none");
    cy.get(".demo-close").then(($close) => {
      const box = rect($close);
      return realMouse(box.left + box.width / 2, box.top + box.height / 2);
    });
    cy.get(".demo-close").should(($close) => {
      expect(getComputedStyle($close[0]!).boxShadow).to.match(/0px 0px 12px 2px/);
      expect(getComputedStyle($close[0]!.querySelector("svg")!).filter).to.match(/drop-shadow/);
    });
  });

  it("closes from the X and from Escape, and hands focus back to the button", () => {
    cy.viewport(1280, 800);
    cy.visit("/install");
    OPEN();
    cy.get(".demo-close").click();
    cy.get("[data-testid=demo-overlay]").should("not.exist");
    cy.get("html").should("not.have.css", "overflow", "hidden");

    OPEN();
    cy.get("[data-testid=demo-overlay]").should("be.visible");
    cy.focused().should("have.id", "demo-title");
    realKey("Escape");
    cy.get("[data-testid=demo-overlay]").should("not.exist");
    cy.focused().should("have.attr", "data-testid", "demo-button");
  });

  it("frames the recording: a 3px black border, 5px corners, a 10px black shadow at 90%", () => {
    cy.viewport(1280, 800);
    cy.visit("/install");
    OPEN();
    cy.get(".demo-gif")
      .should("have.css", "border-top-width", "3px")
      .and("have.css", "border-top-style", "solid")
      .and("have.css", "border-top-color", "rgb(0, 0, 0)")
      .and("have.css", "border-top-left-radius", "5px")
      .and("have.css", "box-shadow", "rgba(0, 0, 0, 0.9) 0px 0px 10px 0px");
  });
});
