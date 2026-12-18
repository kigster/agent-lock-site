import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SECTIONS } from "@/components/layout/sections";

const SRC = join(__dirname, "../../src");

/** Every source file a transcript could sit in, with its text. */
function sources(dir: string = SRC): { file: string; text: string }[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sources(path);
    return /\.tsx?$/.test(entry.name) ? [{ file: path, text: readFileSync(path, "utf8") }] : [];
  });
}

// A transcript line that sums up a run, as alock 5.0.1 prints it: "Released 1 lock."
const SUMMARY = /^\s*(Renewed|Released|Would release) (\d+) (\S+)\.(?:`;)?$/gm;

describe("the transcripts on the site", () => {
  const summaries = sources().flatMap(({ file, text }) =>
    [...text.matchAll(SUMMARY)].map((match) => ({ file, line: match[0].trim().replace(/`;$/, ""), count: Number(match[2]), noun: match[3] })),
  );

  it("include summary lines to check", () => {
    expect(summaries.length).toBeGreaterThan(0);
  });

  // 5.0.1 counts: "Renewed 1 lock." and "Released 2 locks.", where 5.0.0 said "lock(s)".
  it.each(summaries)("agree the count with its noun: $line", ({ count, noun }) => {
    expect(noun).toBe(count === 1 ? "lock" : "locks");
  });
});

// 5.0.0 hedged every count with "lock(s)" or "file(s)"; 5.0.1 counts. The
// what's new page quotes the old wording once, on purpose, and nothing else may.
const HEDGED = /\b(lock|file)\(s\)/g;
const OLD_WORDING = /where 5\.0\.0 said\{" "\}\s*<C>lock\(s\)<\/C> and <C>file\(s\)<\/C>/;

describe("the counts on the site", () => {
  it("quote 5.0.0's hedged wording exactly once, on the what's new page", () => {
    const quoting = sources().filter(({ text }) => OLD_WORDING.test(text));
    expect(quoting.map(({ file }) => file.slice(SRC.length))).toEqual(["/components/sections/whats-new.tsx"]);
  });

  it.each(sources().map(({ file, text }) => ({ name: file.slice(SRC.length + 1), text })))(
    "never hedge a count anywhere else: $name",
    ({ text }) => {
      expect(text.replace(OLD_WORDING, "").match(HEDGED)).toBeNull();
    },
  );
});

describe("the what's new page", () => {
  const whatsNew = SECTIONS.find((section) => section.href === "/whats-new");

  it("describes both 5.0 releases to search engines and link previews", () => {
    expect(whatsNew?.label).toBe("What's New in 5.0");
    expect(whatsNew?.description).toContain("5.0.0");
    expect(whatsNew?.description).toContain("5.0.1");
  });
});
