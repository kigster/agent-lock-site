// What a link to the site looks like when somebody pastes it somewhere.
describe("sharing", () => {
  it("describes itself to Open Graph and Twitter", () => {
    cy.visit("/");

    cy.get('meta[property="og:title"]').should("have.attr", "content").and("contain", "agent-lock");
    cy.get('meta[property="og:image:alt"]').first().should("have.attr", "content").and("contain", "lock acquired, conflict avoided");
    cy.get('meta[name="twitter:card"]').should("have.attr", "content", "summary_large_image");
    cy.get('link[rel="canonical"]').should("have.attr", "href");
  });

  it("offers a card sized for each destination, the wide one first", () => {
    cy.visit("/");

    // Each image's width and height, as "WxH", in the order the page lists them.
    const sizes = (attribute: "property" | "name", image: string) =>
      cy.document().then((doc) => {
        const read = (side: string) =>
          Array.from(doc.querySelectorAll(`meta[${attribute}="${image}:${side}"]`)).map((meta) => meta.getAttribute("content"));
        const widths = read("width");
        return read("height").map((height, index) => `${widths[index]}x${height}`);
      });

    // Open Graph for Facebook, LinkedIn, Slack and Discord, then a square for small previews.
    sizes("property", "og:image").should("deep.equal", ["1200x630", "1200x1200"]);
    // X draws its large card at 16:9.
    sizes("name", "twitter:image").should("deep.equal", ["1200x675"]);
  });

  it("serves every card as a PNG image of a real size", () => {
    cy.visit("/");

    cy.get('meta[property="og:image"], meta[name="twitter:image"]').should("have.length", 3);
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

  // Every path renders the same document, so its own tags are what set a page apart.
  it("gives each section page its own description, address and card", () => {
    cy.visit("/ruby");

    cy.get('meta[name="description"]').should("have.attr", "content").and("contain", "Agent::Lock::Facade");
    cy.get('meta[property="og:url"]').should("have.attr", "content").and("match", /\/ruby$/);
    cy.get('link[rel="canonical"]').should("have.attr", "href").and("match", /\/ruby$/);
    cy.get('meta[property="og:image"]').should("have.length.at.least", 1);
    cy.get('meta[name="twitter:image"]').should("have.length", 1);
  });

  it("describes the gem to search engines as structured data", () => {
    cy.visit("/");

    cy.get('script[type="application/ld+json"]')
      .should("have.length", 1)
      .invoke("text")
      .then((text) => {
        const types = JSON.parse(text)["@graph"].map((node: { "@type": string }) => node["@type"]);
        expect(types).to.deep.equal(["WebSite", "SoftwareApplication"]);
      });
  });
});
