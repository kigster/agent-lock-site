import { describe, expect, it } from "vitest";
import { acquire, locksCovering, ownLockAt, release } from "@/lib/locks";
import type { Holder, Lock } from "@/lib/locks";

const DISPATCHER: Holder = { id: "dispatcher", parentId: null };
const BACKEND: Holder = { id: "backend", parentId: "dispatcher" };
const FRONTEND: Holder = { id: "frontend", parentId: "dispatcher" };
const STRANGER: Holder = { id: "turing", parentId: null };
const NOW = "2026-11-27T19:00:00Z";

function lock(holder: Holder, scope: string, intent = ""): Lock {
  return { scope, holder: holder.id, parentId: holder.parentId, intent, since: NOW };
}

const UMBRELLA = lock(DISPATCHER, "lib/billing/**", "plan 003.00: build");
const TAX = lock(BACKEND, "lib/billing/tax.rb", "tax rounding");
const HELD = [UMBRELLA, TAX];

describe("acquire", () => {
  it("grants a free scope and records who took it", () => {
    const { outcome, locks } = acquire(HELD, STRANGER, "spec/**", "specs", NOW);

    expect(outcome).toEqual({ status: "acquired", lock: lock(STRANGER, "spec/**", "specs") });
    expect(locks).toHaveLength(3);
  });

  it("refuses a stranger everything inside somebody's claim, naming every holder", () => {
    const { outcome, locks } = acquire(HELD, STRANGER, "lib/billing/tax.rb", "", NOW);

    expect(outcome).toEqual({ status: "held", blocking: [UMBRELLA, TAX] });
    expect(locks).toEqual(HELD);
  });

  it("lets a child claim inside its parent's scope", () => {
    const { outcome } = acquire(HELD, FRONTEND, "lib/billing/totals.rb", "", NOW);

    expect(outcome.status).toBe("acquired");
  });

  it("refuses a child what its sibling holds, and blames only the sibling", () => {
    const { outcome } = acquire(HELD, FRONTEND, "lib/billing/tax.rb", "", NOW);

    expect(outcome).toEqual({ status: "held", blocking: [TAX] });
  });

  it("refuses a child its parent's whole scope, before anything else", () => {
    const { outcome, locks } = acquire(HELD, FRONTEND, "lib/billing/**", "", NOW);

    expect(outcome).toEqual({ status: "parent_scope", lock: UMBRELLA });
    expect(locks).toEqual(HELD);
  });

  it("refuses a child its parent's whole scope under the scope's twin as well", () => {
    const plain = lock(DISPATCHER, "lib/billing", "plan 003.00: build");
    const { outcome } = acquire([plain], FRONTEND, "lib/billing/**", "", NOW);

    expect(outcome).toEqual({ status: "parent_scope", lock: plain });
  });

  it("answers ALREADY YOURS inside a plain path the holder claimed", () => {
    const plain = lock(STRANGER, "lib/billing");
    const { outcome } = acquire([plain], STRANGER, "lib/billing/tax.rb", "", NOW);

    expect(outcome).toEqual({ status: "already_mine", lock: plain });
  });

  it("answers that a scope is already the holder's, without a second lock", () => {
    const { outcome, locks } = acquire(HELD, DISPATCHER, "lib/billing/invoice.rb", "", NOW);

    expect(outcome).toEqual({ status: "already_mine", lock: UMBRELLA });
    expect(locks).toEqual(HELD);
  });

  it("never mutates the list it was given", () => {
    const before = [...HELD];
    acquire(HELD, STRANGER, "spec/**", "", NOW);

    expect(HELD).toEqual(before);
  });
});

describe("release", () => {
  it("gives back the holder's own lock", () => {
    const { outcome, locks } = release(HELD, BACKEND, "lib/billing/tax.rb");

    expect(outcome).toEqual({ status: "released", lock: TAX });
    expect(locks).toEqual([UMBRELLA]);
  });

  it("refuses to release somebody else's", () => {
    const { outcome, locks } = release(HELD, FRONTEND, "lib/billing/tax.rb");

    expect(outcome).toEqual({ status: "refused", lock: TAX });
    expect(locks).toEqual(HELD);
  });

  it("finds the holder's lock typed in another case, or under the scope's twin", () => {
    const readme = lock(BACKEND, "README.md");
    const docs = lock(BACKEND, "docs");

    expect(release([readme], BACKEND, "readme.md").outcome).toEqual({ status: "released", lock: readme });
    expect(release([docs], BACKEND, "docs/**").outcome).toEqual({ status: "released", lock: docs });
  });

  it("says so when nothing is locked there", () => {
    const { outcome, locks } = release(HELD, BACKEND, "docs/**");

    expect(outcome).toEqual({ status: "not_found", scope: "docs/**" });
    expect(locks).toEqual(HELD);
  });
});

describe("ownLockAt", () => {
  it("finds the holder's lock at exactly that scope", () => {
    expect(ownLockAt(HELD, BACKEND, "lib/billing/tax.rb")).toBe(TAX);
  });

  it("ignores a lock that merely covers the scope, and other holders", () => {
    expect(ownLockAt(HELD, DISPATCHER, "lib/billing/tax.rb")).toBeUndefined();
    expect(ownLockAt(HELD, FRONTEND, "lib/billing/tax.rb")).toBeUndefined();
  });
});

describe("locksCovering", () => {
  it("lists every lock that takes a path in", () => {
    expect(locksCovering(HELD, "lib/billing/tax.rb")).toEqual([UMBRELLA, TAX]);
    expect(locksCovering(HELD, "lib/billing/totals.rb")).toEqual([UMBRELLA]);
    expect(locksCovering(HELD, "Gemfile")).toEqual([]);
  });
});
