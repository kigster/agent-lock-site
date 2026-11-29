import { describe, expect, it } from "vitest";
import { GTM_ID, VIRTUAL_PAGE_VIEW, tagManagerEnabled, virtualPageView } from "@/lib/analytics";
import { SITE } from "@/lib/site";

const ORIGIN = "https://agent-lock.dev";

describe("tagManagerEnabled", () => {
  it("loads Tag Manager on the production deployment", () => {
    expect(tagManagerEnabled({ VERCEL_ENV: "production" })).toBe(true);
  });

  it("leaves it out of previews and local builds", () => {
    expect(tagManagerEnabled({ VERCEL_ENV: "preview" })).toBe(false);
    expect(tagManagerEnabled({})).toBe(false);
  });

  it("reports to the site's container", () => {
    expect(GTM_ID).toBe("GTM-P98MBGLN");
  });
});

describe("virtualPageView", () => {
  it("names the section as a path, in the location GA4 reads it from", () => {
    expect(virtualPageView("#machines", ORIGIN, "Many machines")).toEqual({
      event: VIRTUAL_PAGE_VIEW,
      page_path: "/machines",
      page_location: "https://agent-lock.dev/machines",
      page_title: `Many machines · ${SITE.name}`,
    });
  });

  it("counts the top of the page as the home page", () => {
    expect(virtualPageView("#top", ORIGIN, "ignored")).toEqual({
      event: VIRTUAL_PAGE_VIEW,
      page_path: "/",
      page_location: "https://agent-lock.dev/",
      page_title: SITE.title,
    });
    expect(virtualPageView("", ORIGIN, null).page_path).toBe("/");
  });

  it("falls back to the site title when the section has no heading", () => {
    expect(virtualPageView("#install", ORIGIN, null).page_title).toBe(SITE.title);
    expect(virtualPageView("#install", ORIGIN, "   ").page_title).toBe(SITE.title);
  });

  it("trims the heading it is given", () => {
    expect(virtualPageView("#ruby", ORIGIN, "  Ruby API\n").page_title).toBe(`Ruby API · ${SITE.name}`);
  });
});
