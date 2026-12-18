import { describe, expect, it } from "vitest";
import { SITE, linkTarget, siteUrl } from "@/lib/site";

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
    const links = [SITE.github, SITE.skill, SITE.docs, SITE.changelog, SITE.release, SITE.rubygems, SITE.openlanes];

    expect(links.every((link) => link.startsWith("https://"))).toBe(true);
  });

  it("describes agent-lock 5.0.1, and names its release notes on GitHub", () => {
    expect(SITE.version).toBe("5.0.1");
    expect(SITE.release).toBe("https://github.com/kigster/agent-lock/releases/tag/v5.0.1");
    expect(SITE.changelog).toBe("https://github.com/kigster/agent-lock/blob/main/CHANGELOG.md");
  });

  it("sends a reader to the gem's documentation site, not to a README", () => {
    expect(SITE.docs).toBe("https://kigster.github.io/agent-lock/");
  });
});

describe("linkTarget", () => {
  it("opens a link that leaves the site in a new tab, without a referrer or an opener", () => {
    expect(linkTarget(SITE.docs)).toEqual({ target: "_blank", rel: "noopener noreferrer" });
    expect(linkTarget("http://example.org")).toEqual({ target: "_blank", rel: "noopener noreferrer" });
  });

  it("leaves a link within the site in the same tab", () => {
    expect(linkTarget("#install")).toEqual({});
    expect(linkTarget("/sitemap.xml")).toEqual({});
    expect(linkTarget(undefined)).toEqual({});
  });
});
