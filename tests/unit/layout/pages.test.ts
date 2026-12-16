import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PAGES, pageFor, pathFor } from "@/components/layout/pages";
import { DETAILS, PRIMARY, SECTIONS } from "@/components/layout/sections";

const APP = join(__dirname, "../../../src/app");

describe("the pages", () => {
  it("starts with the hero, then every section", () => {
    expect(PAGES).toEqual(["top", ...SECTIONS.map((section) => section.href.slice(1))]);
  });

  it("maps paths to pages and back", () => {
    expect(pageFor("/")).toBe("top");
    expect(pageFor("/install")).toBe("install");
    expect(pageFor("/install/")).toBe("install");
    expect(pageFor("/no-such-section")).toBeNull();
    expect(pathFor("top")).toBe("/");
    expect(pathFor("install")).toBe("/install");
  });

  it("splits the sections between the bar and its Details menu", () => {
    expect([...PRIMARY, ...DETAILS]).toHaveLength(SECTIONS.length);
    expect(DETAILS.map((section) => section.label)).toEqual([
      "What's New in 5.0",
      "Multiple Cooperating Nodes",
      "Sub-Agents and their Parent Processes",
      "CLI Commands",
      "Ruby API",
      "Peek into the Lock Document",
      "OpenLanes - Software Factory that uses agent-lock",
    ]);
  });

  // Each section is its own static route, so the folders must match the list.
  it.each(PAGES.filter((page) => page !== "top"))("has a route for /%s, named for it", (page) => {
    const file = join(APP, page, "page.tsx");
    expect(existsSync(file)).toBe(true);
    expect(readFileSync(file, "utf8")).toContain(`sectionMetadata("${page}")`);
  });

  it("has no route that is not a page", () => {
    const routes = readdirSync(APP, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && existsSync(join(APP, entry.name, "page.tsx")))
      .map((entry) => entry.name);
    expect(routes.sort()).toEqual(PAGES.filter((page) => page !== "top").sort());
  });
});
