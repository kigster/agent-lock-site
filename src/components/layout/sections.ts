/** One page the bar links to. `details` ones sit in the bar's Details menu rather than on the bar itself. */
export type NavSection = { href: `/${string}`; label: string; details?: true };

/**
 * Every section a reader can open. The bar shows the first three, then Details
 * holding the rest in this order; the phone menu lists them the same way.
 */
export const SECTIONS: readonly NavSection[] = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/install", label: "Installation" },
  { href: "/discussion", label: "User Comments" },
  { href: "/many-machines", label: "Multiple Cooperating Nodes", details: true },
  { href: "/families", label: "Sub-Agents and their Parent Processes", details: true },
  { href: "/commands", label: "CLI Commands", details: true },
  { href: "/ruby", label: "Ruby API", details: true },
  { href: "/document", label: "Peek into the Lock Document", details: true },
  { href: "/openlanes", label: "OpenLanes - Software Factory that uses agent-lock", details: true },
];

/** The sections on the bar itself. */
export const PRIMARY = SECTIONS.filter((section) => !section.details);

/** The sections behind the bar's Details menu. */
export const DETAILS = SECTIONS.filter((section) => section.details);
