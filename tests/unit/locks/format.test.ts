import { describe, expect, it } from "vitest";
import { commandLine, exitCode, outputLines } from "@/lib/locks";
import type { Holder, Lock, Outcome } from "@/lib/locks";

const LUKE: Holder = { id: "luke-backend", parentId: "dispatcher" };
const LOCK: Lock = {
  scope: "lib/billing/**",
  holder: "luke-backend",
  parentId: "dispatcher",
  intent: "rewriting the invoices",
  since: "2026-09-09T21:04:11Z",
};
const QUIET: Lock = { ...LOCK, scope: "docs/**", holder: "hopper", intent: "" };

describe("commandLine", () => {
  it("names the agent, quotes a glob and quotes the intent", () => {
    expect(commandLine(LUKE, "acquire", "lib/billing/**", "tax rounding")).toBe(
      'AGENT_ID=luke-backend alock acquire "lib/billing/**" "tax rounding"',
    );
  });

  it("leaves the intent off when there is none", () => {
    expect(commandLine(LUKE, "acquire", "lib/billing/tax.rb")).toBe(
      "AGENT_ID=luke-backend alock acquire lib/billing/tax.rb",
    );
  });

  it("runs bare for a holder with no AGENT_ID", () => {
    expect(commandLine(LUKE, "acquire", "spec/**", "specs", true)).toBe('alock acquire "spec/**" "specs"');
  });

  it("never passes an intent to release", () => {
    expect(commandLine(LUKE, "release", "spec/**", "specs")).toBe('AGENT_ID=luke-backend alock release "spec/**"');
  });
});

describe("outputLines and exitCode", () => {
  const cases: Array<{ outcome: Outcome; lines: string[]; exit: 0 | 1 }> = [
    {
      outcome: { status: "acquired", lock: LOCK },
      lines: ["ACQUIRED lib/billing/**  (holder: luke-backend)"],
      exit: 0,
    },
    { outcome: { status: "already_mine", lock: LOCK }, lines: ["ALREADY YOURS lib/billing/**"], exit: 0 },
    {
      outcome: { status: "held", blocking: [LOCK, QUIET] },
      lines: [
        "REFUSED, do not write here",
        "HELD  lib/billing/**  by luke-backend  since 2026-09-09T21:04:11Z",
        "      intent: rewriting the invoices",
        "HELD  docs/**  by hopper  since 2026-09-09T21:04:11Z",
      ],
      exit: 1,
    },
    {
      outcome: { status: "parent_scope", lock: LOCK },
      lines: [
        "REFUSED: lib/billing/** is your parent's (luke-backend) whole claim; claim a narrower scope inside it",
      ],
      exit: 1,
    },
    { outcome: { status: "released", lock: LOCK }, lines: ["RELEASED lib/billing/**"], exit: 0 },
    { outcome: { status: "not_found", scope: "docs/**" }, lines: ["NOT LOCKED docs/**"], exit: 1 },
    {
      outcome: { status: "refused", lock: LOCK },
      lines: ["REFUSED: lib/billing/** is held by luke-backend, not you"],
      exit: 1,
    },
  ];

  it.each(cases)("$outcome.status", ({ outcome, lines, exit }) => {
    expect(outputLines(outcome)).toEqual(lines);
    expect(exitCode(outcome)).toBe(exit);
  });
});
