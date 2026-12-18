/**
 * One page the bar links to. `details` ones sit in the bar's Details menu
 * rather than on the bar itself. `description` is what search engines and link
 * previews show for the page: every path renders the same document, so this is
 * what tells them apart. Keep it under 160 characters, where Google cuts off.
 */
export type NavSection = { href: `/${string}`; label: string; description: string; details?: true };

/**
 * Every section a reader can open. The bar shows the first three, then Details
 * holding the rest in this order; the phone menu lists them the same way.
 */
export const SECTIONS: readonly NavSection[] = [
  {
    href: "/how-it-works",
    label: "How it works",
    description:
      "How agent-lock coordinates coding agents across machines: point every checkout at one Redis and each clone reads the same locks, wherever it lives.",
  },
  {
    href: "/install",
    label: "Installation",
    description:
      "Install the agent-lock gem and teach your coding agents to claim files before they write, in three steps that put the rule where agents read it.",
  },
  {
    href: "/discussion",
    label: "User Comments",
    description:
      "Questions, ideas and bug reports about agent-lock, the advisory lock tool for AI coding agents. Sign in with GitHub to join the discussion.",
  },
  {
    href: "/whats-new",
    label: "What's New in 5.0",
    description:
      "agent-lock 5.0.0 and 5.0.1: every lock expires, holders are judged by machine and boot, Windows joins in, a bare renew can exit 1, and how to upgrade.",
    details: true,
  },
  {
    href: "/many-machines",
    label: "Multiple Cooperating Nodes",
    description:
      "On every machine, alock acquire tells a coding agent who holds a file, since when and why, so it waits or works elsewhere instead of clobbering it.",
    details: true,
  },
  {
    href: "/families",
    label: "Sub-Agents and their Parent Processes",
    description:
      "Claude Code sub-agents share their parent's process. agent-lock keeps who owns a lock apart from whom it blocks, so sub-agents never collide.",
    details: true,
  },
  {
    href: "/commands",
    label: "CLI Commands",
    description:
      "Every alock command, from acquire, renew and release to check, list and whoami, with arguments, flags, examples and JSON output for scripts.",
    details: true,
  },
  {
    href: "/ruby",
    label: "Ruby API",
    description:
      "Use agent-lock from Ruby: every alock command is a method on Agent::Lock::Facade that runs in-process, and a refusal raises Agent::Lock::Refused.",
    details: true,
  },
  {
    href: "/document",
    label: "Peek into the Lock Document",
    description:
      "Each agent-lock lock is a small Markdown document: who holds the scope, until when, what for, and dated progress notes that agents and people can read.",
    details: true,
  },
  {
    href: "/openlanes",
    label: "OpenLanes - Software Factory that uses agent-lock",
    description:
      "OpenLanes, a software factory that turns a brief into a pull request, locks through agent-lock: the Ruby API for its dispatcher, alock for its agents.",
    details: true,
  },
];

/** The sections on the bar itself. */
export const PRIMARY = SECTIONS.filter((section) => !section.details);

/** The sections behind the bar's Details menu. */
export const DETAILS = SECTIONS.filter((section) => section.details);
