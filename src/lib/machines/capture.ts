import { boxTable } from "./box";

/*
 * What alock 4.0.0 printed, captured against a local Redis from two clones of
 * acme/shop in two temporary folders. Each clone ran under its own hostname, so
 * Machine 2 sees the lock the way it would across real machines: it cannot ask
 * another host whether a process is alive, and it says which host to go to.
 *
 * Two edits: Machine 1's temporary folder reads as /Users/turing/shop, and the
 * agent is named for its role, backend-builder.
 */

export const ACQUIRED_BY_AGENT = "ACQUIRED lib/billing/**  (holder: backend-builder)";

export const SHOW_REPO = boxTable(
  ["Scope", "Holder", "Held", "Alive", "Release"],
  [
    [
      "lib/billing/**",
      "backend-builder",
      "12.6s",
      "unknown",
      "alock break --dir /Users/turing/shop lib/billing/\\*\\*  # main on turing-laptop",
    ],
  ],
);

export const REFUSED = [
  "REFUSED, do not write here",
  "HELD  lib/billing/**  by backend-builder  since 2026-11-29T06:28:14Z",
  "      intent: rewriting the invoices",
] as const;

export const RELEASED = "RELEASED lib/billing/**";

export const ACQUIRED_BY_HARNESS = "ACQUIRED lib/billing/**  (holder: harness)";
