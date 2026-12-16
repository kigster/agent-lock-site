import { describe, expect, it } from "vitest";
import { conflicts, covers, fixedPart, names, quoted, recursive, sameAs, twin } from "@/lib/locks";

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
    // Case is folded on every filesystem.
    ["README.md", "readme.md"],
    ["Lib/**", "lib/cli.rb"],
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
    ["GEMFILE", "Gemfile"],
    ["Lib/Billing/**", "lib/billing/tax.rb"],
    // 5.0.0: a scope with no wildcard covers what is under it, since no
    // stranger can claim anything below it.
    ["lib/billing", "lib/billing/tax.rb"],
  ])("%s covers %s", (outer, inner) => {
    expect(covers(outer, inner)).toBe(true);
  });

  it.each([
    ["lib/billing/tax.rb", "lib/billing/**"],
    ["lib/billing/**", "lib/shipping/rates.rb"],
    // Only "everything under a directory" can promise to take a path in.
    ["lib/*.rb", "lib/cli.rb"],
    // Ending in /** is not enough: the wildcard before it makes it partial.
    ["lib/*/**", "lib/billing/tax.rb"],
  ])("%s does not cover %s", (outer, inner) => {
    expect(covers(outer, inner)).toBe(false);
  });
});

describe("sameAs", () => {
  it("is one claim in any case", () => {
    expect(sameAs("README.md", "readme.md")).toBe(true);
    expect(sameAs("lib/**", "lib")).toBe(false);
  });
});

describe("recursive", () => {
  it.each([
    ["**", true],
    ["lib/**", true],
    ["lib/*/**", false],
    ["lib/*.rb", false],
    ["lib", false],
  ])("%s is %s", (pattern, expected) => {
    expect(recursive(pattern)).toBe(expected);
  });
});

describe("twin", () => {
  it("pairs a plain path with everything under it, both ways", () => {
    expect(twin("lib")).toBe("lib/**");
    expect(twin("lib/**")).toBe("lib");
  });

  it("has none for the whole tree or a partial glob", () => {
    expect(twin("**")).toBeNull();
    expect(twin("*.rb")).toBeNull();
    expect(twin("lib/*.rb")).toBeNull();
  });
});

describe("names", () => {
  it("finds a stored lock by its scope in any case, or by the scope's twin", () => {
    expect(names("README.md", "readme.md")).toBe(true);
    expect(names("lib", "lib/**")).toBe(true);
    expect(names("lib/**", "Lib")).toBe(true);
    expect(names("lib/*.rb", "lib")).toBe(false);
    expect(names("docs/**", "**")).toBe(false);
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
