import { describe, expect, it } from "vitest";
import { conflicts, covers, fixedPart, quoted } from "@/lib/locks";

describe("fixedPart", () => {
  it.each([
    ["lib/billing/**", "lib/billing"],
    ["**", ""],
    ["lib/cli.rb", "lib/cli.rb"],
    ["lib/*/tax.rb", "lib"],
    ["workflow", "workflow"],
    ["src/{a,b}/x", "src"],
  ])("of %s is %j", (pattern, fixed) => {
    expect(fixedPart(pattern)).toBe(fixed);
  });
});

describe("conflicts", () => {
  it.each([
    ["workflow/**", "workflow/lib/cli.rb"],
    ["workflow/lib/cli.rb", "workflow/**"],
    ["workflow", "workflow/**"],
    ["**", "docs/readme.md"],
    ["lib/*.rb", "lib/*.rb"],
    ["lib/billing/tax.rb", "lib/billing/tax.rb"],
  ])("%s and %s conflict", (a, b) => {
    expect(conflicts(a, b)).toBe(true);
  });

  it.each([
    ["workflow/**", "docs/**"],
    ["lib/billing/tax.rb", "lib/billing/totals.rb"],
    // A shared prefix is not a shared directory.
    ["lib/bill/**", "lib/billing/**"],
  ])("%s and %s do not", (a, b) => {
    expect(conflicts(a, b)).toBe(false);
  });
});

describe("covers", () => {
  it.each([
    ["lib/billing/**", "lib/billing/tax.rb"],
    ["lib/billing/**", "lib/billing/**"],
    ["lib/billing/**", "lib/billing/reports/**"],
    ["**", "Gemfile"],
    ["Gemfile", "Gemfile"],
  ])("%s covers %s", (outer, inner) => {
    expect(covers(outer, inner)).toBe(true);
  });

  it.each([
    ["lib/billing/tax.rb", "lib/billing/**"],
    ["lib/billing/**", "lib/shipping/rates.rb"],
    // Only "everything under a directory" can promise to take a path in.
    ["lib/*.rb", "lib/cli.rb"],
  ])("%s does not cover %s", (outer, inner) => {
    expect(covers(outer, inner)).toBe(false);
  });
});

describe("quoted", () => {
  it("quotes what a shell would expand", () => {
    expect(quoted("lib/billing/**")).toBe('"lib/billing/**"');
    expect(quoted("src/{a,b}")).toBe('"src/{a,b}"');
  });

  it("leaves a plain path alone", () => {
    expect(quoted("lib/billing/tax.rb")).toBe("lib/billing/tax.rb");
  });
});
