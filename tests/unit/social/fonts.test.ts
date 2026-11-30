import { existsSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CARD_FONT_FILES } from "@/components/social/font-files";

const readFile = vi.fn();
vi.mock("node:fs/promises", () => ({ readFile, default: { readFile } }));

// A fresh copy of the module each time, so its cache starts empty.
async function freshFonts() {
  vi.resetModules();
  return import("@/components/social/fonts");
}

afterEach(() => readFile.mockReset());

describe("the share card fonts", () => {
  // Every page imports this module for its card metadata. When it read the
  // files on import, a Vercel function without them answered crawlers with a 500.
  it("reads nothing when the module loads", async () => {
    await freshFonts();

    expect(readFile).not.toHaveBeenCalled();
  });

  it("reads each file once, however often the cards ask", async () => {
    readFile.mockResolvedValue(Buffer.from("woff"));
    const { loadCardFonts } = await freshFonts();

    const [first] = await Promise.all([loadCardFonts(), loadCardFonts()]);

    expect(readFile).toHaveBeenCalledTimes(CARD_FONT_FILES.length);
    expect(first.map(({ name, weight }) => `${name} ${weight}`)).toEqual(
      CARD_FONT_FILES.map(({ name, weight }) => `${name} ${weight}`),
    );
  });

  it("tries again after a failed read", async () => {
    readFile.mockRejectedValueOnce(new Error("ENOENT")).mockResolvedValue(Buffer.from("woff"));
    const { loadCardFonts } = await freshFonts();

    await expect(loadCardFonts()).rejects.toThrow("ENOENT");
    await expect(loadCardFonts()).resolves.toHaveLength(CARD_FONT_FILES.length);
  });

  it("names files that exist, so the trace in next.config.ts finds them", () => {
    for (const { path } of CARD_FONT_FILES) expect(existsSync(join(process.cwd(), path)), path).toBe(true);
  });
});
