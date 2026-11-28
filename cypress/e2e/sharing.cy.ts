// What a link to the site looks like when somebody pastes it somewhere.
describe("sharing", () => {
  it("describes itself to Open Graph and Twitter", () => {
    cy.visit("/");

    cy.get('meta[property="og:title"]').should("have.attr", "content").and("contain", "agent-lock");
    cy.get('meta[property="og:image:width"]').should("have.attr", "content", "1200");
    cy.get('meta[property="og:image:height"]').should("have.attr", "content", "630");
    cy.get('meta[property="og:image:alt"]').should("have.attr", "content").and("contain", "lock acquired, conflict avoided");
    cy.get('meta[name="twitter:card"]').should("have.attr", "content", "summary_large_image");
    cy.get('link[rel="canonical"]').should("have.attr", "href");
  });

  it("serves both cards as PNG images of a real size", () => {
    cy.visit("/");

    ['meta[property="og:image"]', 'meta[name="twitter:image"]'].forEach((selector) => {
      cy.get(selector)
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
