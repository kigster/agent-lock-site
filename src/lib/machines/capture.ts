import { boxTable } from "./box";

/*
 * What alock 5.0.0 printed, captured against a local Redis from two clones of
 * acme/shop in two temporary folders. 5.0.1 prints these lines the same.
 *
 * Three edits: Machine 1's temporary folder reads as /Users/turing/shop, its
 * host as turing-laptop, and Alive as unknown. Both clones ran on one machine,
 * where the holder's pid can be asked and Alive read yes. From another
 * machine, the record's `machine` and `boot_session` are not this node's, so
 * RedisIndex.holder cannot ask the pid and answers unknown, and the break line
 * names the host to go to.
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
      "alock break --dir /Users/turing/shop 'lib/billing/**'  # main on turing-laptop",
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
