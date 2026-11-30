import { describe, expect, it } from "vitest";
import { SECTIONS } from "@/components/layout/sections";
import { SITE } from "@/lib/site";

// Google cuts a result's description past about 160 characters, and every path
// renders the same document, so each page's own description is what sets it apart.
describe("search descriptions", () => {
  const all = [{ href: "/", description: SITE.summary }, ...SECTIONS];

  it.each(all)("$href fits in a search result", ({ description }) => {
    expect(description.length).toBeGreaterThanOrEqual(70);
    expect(description.length).toBeLessThanOrEqual(160);
  });

  it("gives every page a description of its own", () => {
    const descriptions = all.map(({ description }) => description);
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });
});
