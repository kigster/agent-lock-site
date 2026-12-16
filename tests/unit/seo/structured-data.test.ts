import { describe, expect, it } from "vitest";
import { structuredData, structuredDataScript } from "@/lib/seo";
import { SITE } from "@/lib/site";

const BASE = "https://example.org";

describe("structuredData", () => {
  const [website, software] = structuredData(BASE)["@graph"];

  it("describes the site at its own address", () => {
    expect(website).toMatchObject({ "@type": "WebSite", url: `${BASE}/`, name: SITE.name });
  });

  it("describes the gem as free developer software at the current version", () => {
    expect(software).toMatchObject({
      "@type": "SoftwareApplication",
      applicationCategory: "DeveloperApplication",
      softwareVersion: SITE.version,
      downloadUrl: SITE.rubygems,
      offers: { "@type": "Offer", price: "0" },
    });
  });

  it("names every platform 5.0 supports", () => {
    expect(software).toMatchObject({ operatingSystem: "macOS, Linux, Windows" });
  });
});

describe("structuredDataScript", () => {
  it("is valid JSON that cannot close its script tag", () => {
    const text = structuredDataScript("https://example.org/</script>");

    expect(text).not.toContain("<");
    expect(JSON.parse(text)["@context"]).toBe("https://schema.org");
  });
});
