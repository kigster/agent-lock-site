import { describe, expect, it } from "vitest";
import { parseRelease } from "@/lib/rubygems/parse";

describe("parseRelease", () => {
  it("reads the version and the download count", () => {
    expect(parseRelease({ name: "agent-lock", version: "3.1.0", downloads: 4495 })).toEqual({
      version: "3.1.0",
      downloads: 4495,
    });
  });

  it("accepts a prerelease version", () => {
    expect(parseRelease({ version: "4.0.0.rc1" })).toEqual({ version: "4.0.0.rc1", downloads: 0 });
  });

  it.each([null, undefined, "3.1.0", 42, {}, { version: 3 }, { version: "<script>" }, { version: "latest" }])(
    "rejects %j",
    (payload) => {
      expect(parseRelease(payload)).toBeNull();
    },
  );
});
