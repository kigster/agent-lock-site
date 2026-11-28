import { afterEach, describe, expect, it, vi } from "vitest";
import { latestRelease } from "@/lib/rubygems";

// `cacheLife` only means something inside Next's cache runtime.
vi.mock("next/cache", () => ({ cacheLife: vi.fn() }));

function reply(body: unknown, ok = true): Response {
  return { ok, json: async () => body } as Response;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("latestRelease", () => {
  it("asks RubyGems for the gem", async () => {
    const fetch = vi.fn().mockResolvedValue(reply({ version: "3.1.0", downloads: 4495 }));
    vi.stubGlobal("fetch", fetch);

    expect(await latestRelease()).toEqual({ version: "3.1.0", downloads: 4495 });
    expect(fetch.mock.calls[0][0]).toBe("https://rubygems.org/api/v1/gems/agent-lock.json");
  });

  it("is null when RubyGems answers with an error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(reply({}, false)));

    expect(await latestRelease()).toBeNull();
  });

  it("is null when RubyGems cannot be reached", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));

    expect(await latestRelease()).toBeNull();
  });
});
