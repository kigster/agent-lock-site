// A pick from the header navigation counts as a page view of its own, with the
// section named as a path, since GA4 drops the #fragment.
type View = { event?: string; page_path?: string; page_location?: string; page_title?: string };

function views(win: Window): View[] {
  const layer = (win as Window & { dataLayer?: View[] }).dataLayer ?? [];
  return layer.filter((entry) => entry.event === "virtual_page_view");
}

// A click before React hydrates would load the path instead of swapping the section.
function hydrated() {
  cy.get('header nav[aria-label=Sections] a[href="/install"]').should(($link) => {
    expect(Object.keys($link[0]!).some((key) => key.startsWith("__reactProps"))).to.eq(true);
  });
}

describe("analytics", () => {
  beforeEach(() => {
    cy.viewport(1280, 800);
    cy.visit("/");
    hydrated();
  });

  it("leaves Tag Manager out of a build that is not the production deployment", () => {
    cy.get('script[src*="googletagmanager.com"]').should("not.exist");
  });

  it("counts a pick from the header as a page view of that section", () => {
    cy.get('header nav[aria-label=Sections] a[href="/many-machines"]').click();
    cy.location("pathname").should("eq", "/many-machines");

    cy.window().should((win) => {
      expect(views(win)).to.have.length(1);
      expect(views(win)[0]).to.include({
        page_path: "/many-machines",
        page_location: `${win.location.origin}/many-machines`,
      });
      expect(views(win)[0].page_title).to.match(/ · agent-lock$/);
    });
  });

  it("counts each new section once, and the logo as the home page", () => {
    cy.get('header nav[aria-label=Sections] a[href="/install"]').click();
    cy.location("pathname").should("eq", "/install");
    cy.get("main").should("have.css", "opacity", "1");
    cy.get('header nav[aria-label=Sections] a[href="/install"]').click();
    cy.get("header a.brand-logo").click();
    cy.location("pathname").should("eq", "/");

    cy.window().should((win) => {
      expect(views(win).map((view) => view.page_path)).to.deep.equal(["/install", "/"]);
    });
  });
});
