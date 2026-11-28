import { describe, expect, it } from "vitest";
import { SITE, siteUrl } from "@/lib/site";

describe("siteUrl", () => {
  it("prefers the configured domain, without a trailing slash", () => {
    const env = { NEXT_PUBLIC_SITE_URL: "https://example.org/", VERCEL_PROJECT_PRODUCTION_URL: "x.vercel.app" };

    expect(siteUrl(env)).toBe("https://example.org");
  });

  it("falls back to the production URL Vercel assigns", () => {
    expect(siteUrl({ VERCEL_PROJECT_PRODUCTION_URL: "agent-lock-site.vercel.app" })).toBe(
      "https://agent-lock-site.vercel.app",
    );
  });

  it("is localhost anywhere else", () => {
    expect(siteUrl({})).toBe("http://localhost:3000");
  });

  it("reads the real environment by default", () => {
    expect(siteUrl()).toMatch(/^https?:\/\//);
  });
});

describe("SITE", () => {
  it("links only over https", () => {
    const links = [SITE.github, SITE.readme, SITE.changelog, SITE.rubygems, SITE.apiDocs, SITE.openlanes];

    expect(links.every((link) => link.startsWith("https://"))).toBe(true);
  });
});
