import { describe, expect, it } from "vitest";
import { CAST, PLAYABLE, REPOSITORY, TREE, YOU, castMember } from "@/lib/demo";

describe("the cast", () => {
  it("gives every member a paint lane of its own", () => {
    expect(new Set(CAST.map((member) => member.lane)).size).toBe(CAST.length);
  });

  it("lets a visitor play a stranger or a child of the dispatcher", () => {
    expect(PLAYABLE.map((member) => member.parentId)).toEqual([null, "dispatcher"]);
    expect(PLAYABLE[0]).toBe(YOU);
  });

  it("looks a member up by id", () => {
    expect(castMember("luke-backend").parentId).toBe("dispatcher");
  });

  it("raises on an id nobody has", () => {
    expect(() => castMember("vader")).toThrow("Nobody in the demo is called vader");
  });
});

describe("the tree", () => {
  it("names the repository", () => {
    expect(REPOSITORY).toEqual({ name: "acme/shop", branch: "main" });
  });

  it("turns a directory into a claim on everything under it", () => {
    expect(TREE.find((node) => node.path === "lib/billing")).toEqual({
      path: "lib/billing",
      name: "billing/",
      depth: 1,
      directory: true,
      scope: "lib/billing/**",
    });
  });

  it("turns a file into a claim on that file", () => {
    expect(TREE.find((node) => node.path === "lib/billing/tax.rb")).toEqual({
      path: "lib/billing/tax.rb",
      name: "tax.rb",
      depth: 2,
      directory: false,
      scope: "lib/billing/tax.rb",
    });
  });

  it("has no path twice", () => {
    expect(new Set(TREE.map((node) => node.path)).size).toBe(TREE.length);
  });
});
