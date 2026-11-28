import { describe, expect, it } from "vitest";
import { SCRIPT, openingSession, playedSession, ready, reduce, stepCommand } from "@/lib/demo";
import type { Session } from "@/lib/demo";

const NOW = "2026-11-27T20:00:00Z";

function claim(session: Session, holderId: string, scope: string): Session {
  return reduce(session, { type: "claim", holderId, scope, since: NOW });
}

function last(session: Session) {
  return session.entries[session.entries.length - 1];
}

describe("the opening scene", () => {
  it("starts with the dispatcher's claim and one agent inside it", () => {
    const session = openingSession();

    expect(session.locks.map((lock) => `${lock.holder} ${lock.scope}`)).toEqual([
      "dispatcher lib/billing/**",
      "luke-backend lib/billing/tax.rb",
    ]);
    expect(session.played).toBe(0);
    expect(ready(session)).toBe(false);
  });

  it("hands out fresh arrays, so one visit cannot change the next", () => {
    openingSession().locks.pop();

    expect(openingSession().locks).toHaveLength(2);
  });
});

describe("the script", () => {
  it("types each step as its agent would", () => {
    expect(SCRIPT.map(stepCommand)).toEqual([
      "AGENT_ID=rey-frontend alock acquire lib/billing/tax.rb",
      'AGENT_ID=rey-frontend alock acquire "app/views/**" "invoice page"',
    ]);
  });

  it("plays a refusal first, then a grant", () => {
    const first = reduce(openingSession(), { type: "play" });
    const second = reduce(first, { type: "play" });

    expect(last(first)).toMatchObject({ exit: 1, lines: expect.arrayContaining(["REFUSED, do not write here"]) });
    expect(last(second)).toMatchObject({ exit: 0, lines: ["ACQUIRED app/views/**  (holder: rey-frontend)"] });
    expect(ready(second)).toBe(true);
  });

  it("has nothing left to play once it has ended", () => {
    const played = playedSession();

    expect(reduce(played, { type: "play" })).toBe(played);
  });
});

describe("a visitor's claim", () => {
  it("is granted on a free path, typed bare", () => {
    const session = claim(playedSession(), "you", "spec/**");

    expect(last(session)).toEqual({
      id: 4,
      command: 'alock acquire "spec/**" "trying alock out"',
      lines: ["ACQUIRED spec/**  (holder: you)"],
      exit: 0,
    });
  });

  it("is refused inside the dispatcher's claim, naming both holders", () => {
    const session = claim(playedSession(), "you", "lib/billing/tax.rb");

    expect(last(session).exit).toBe(1);
    expect(last(session).lines.join("\n")).toContain("by dispatcher");
    expect(last(session).lines.join("\n")).toContain("by luke-backend");
  });

  it("is granted there to a child of the dispatcher", () => {
    const session = claim(playedSession(), "rey-frontend", "lib/billing/totals.rb");

    expect(last(session).lines).toEqual(["ACQUIRED lib/billing/totals.rb  (holder: rey-frontend)"]);
  });

  it("releases a claim that is clicked a second time", () => {
    const held = claim(playedSession(), "you", "spec/**");
    const released = claim(held, "you", "spec/**");

    expect(last(released)).toMatchObject({ command: 'alock release "spec/**"', lines: ["RELEASED spec/**"], exit: 0 });
    expect(released.locks).toEqual(playedSession().locks);
  });

  it("skips the rest of the script when it comes early", () => {
    const session = claim(openingSession(), "you", "Gemfile");

    expect(ready(session)).toBe(true);
    expect(session.entries).toHaveLength(playedSession().entries.length + 1);
  });

  it("is undone by a reset", () => {
    const session = claim(playedSession(), "you", "spec/**");

    expect(reduce(session, { type: "reset" })).toEqual(playedSession());
  });
});
