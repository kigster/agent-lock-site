import { describe, expect, it } from "vitest";
import { classifyLine, splitComment } from "@/lib/transcript/classify";

describe("classifyLine", () => {
  it.each([
    ['$ alock acquire "lib/**"', "command"],
    ["# another session asks first", "comment"],
    ["   # indented comment", "comment"],
    ["ACQUIRED lib/**  (holder: backend)", "granted"],
    ["ALREADY YOURS lib/**", "granted"],
    ["RELEASED lib/**", "granted"],
    ["  RELEASED src/billing/**  branch main on turing-laptop", "granted"],
    ["RENEWED lib/**  (expires 2026-12-16T21:10:06Z, 4h after a touch)", "granted"],
    ["NOTED lib/**", "granted"],
    ["AMBIGUOUS: docs/** is locked on 2 branches; nothing to break until you name one", "held"],
    ["REFUSED, do not write here", "refused"],
    ["REFUSED: lib/** is held by backend, not you", "refused"],
    ["HELD  lib/**  by backend  since 2026-09-09T21:04:11Z", "held"],
    ["INTERRUPTED WORK on workflow/**, left by backend", "held"],
    ["NOT LOCKED docs/**", "held"],
    ["      intent: rewriting the invoices", "plain"],
    ["", "plain"],
  ])("%j is %s", (line, kind) => {
    expect(classifyLine(line)).toBe(kind);
  });
});

describe("splitComment", () => {
  it("splits a command from the comment trailing it", () => {
    expect(splitComment("alock version     # alock must be on PATH")).toEqual({
      code: "alock version",
      comment: "     # alock must be on PATH",
    });
  });

  it("returns the whole command when there is no comment", () => {
    expect(splitComment("gem install agent-lock")).toEqual({ code: "gem install agent-lock", comment: "" });
  });

  it("does not mistake a # inside a word for a comment", () => {
    expect(splitComment("alock note lib/a.rb issue#12")).toEqual({ code: "alock note lib/a.rb issue#12", comment: "" });
  });
});
