// What a link to the site looks like when somebody pastes it somewhere.
describe("sharing", () => {
  it("describes itself to Open Graph and Twitter", () => {
    cy.visit("/");

    cy.get('meta[property="og:title"]').should("have.attr", "content").and("contain", "agent-lock");
    cy.get('meta[property="og:image:alt"]').first().should("have.attr", "content").and("contain", "agent-lock logo");
    cy.get('meta[name="twitter:card"]').should("have.attr", "content", "summary_large_image");
    cy.get('link[rel="canonical"]').should("have.attr", "href");
  });

  // iMessage lays every og:image it finds side by side, cropped, so there is one.
  it("offers exactly one card, the wide one, to every destination", () => {
    cy.visit("/");

    // Each image's width and height, as "WxH", in the order the page lists them.
    const sizes = (attribute: "property" | "name", image: string) =>
      cy.document().then((doc) => {
        const read = (side: string) =>
          Array.from(doc.querySelectorAll(`meta[${attribute}="${image}:${side}"]`)).map((meta) => meta.getAttribute("content"));
        const widths = read("width");
        return read("height").map((height, index) => `${widths[index]}x${height}`);
      });

    sizes("property", "og:image").should("deep.equal", ["1200x630"]);
    sizes("name", "twitter:image").should("deep.equal", ["1200x630"]);
  });

  it("serves every card as a PNG image of a real size", () => {
    cy.visit("/");

    cy.get('meta[property="og:image"], meta[name="twitter:image"]').should("have.length", 2);
    cy.get('meta[property="og:image"], meta[name="twitter:image"]').each(($meta) => {
      cy.wrap($meta)
        .should("have.attr", "content")
        .then((url) => {
          const path = new URL(String(url)).pathname + new URL(String(url)).search;
          cy.request({ url: path, encoding: "binary" }).then((response) => {
            expect(response.status).to.eq(200);
            expect(response.headers["content-type"]).to.contain("image/png");
            expect(response.body.length).to.be.greaterThan(20000);
          });
        });
    });
  });

  it("serves the icons, the manifest and the crawler files", () => {
    [
      ["/icon.svg", "image/svg+xml"],
      ["/favicon.ico", "image/x-icon"],
      ["/apple-icon", "image/png"],
      ["/manifest.webmanifest", "application/manifest+json"],
      ["/robots.txt", "text/plain"],
      ["/sitemap.xml", "application/xml"],
      ["/llms.txt", "text/plain"],
    ].forEach(([path, type]) => {
      cy.request(path).then((response) => {
        expect(response.status, path).to.eq(200);
        expect(response.headers["content-type"], path).to.contain(type);
      });
    });
  });

  it("sends the security headers", () => {
    cy.request("/").then((response) => {
      expect(response.headers["x-content-type-options"]).to.eq("nosniff");
      expect(response.headers["x-frame-options"]).to.eq("DENY");
      expect(response.headers).not.to.have.property("x-powered-by");
    });
  });
});
