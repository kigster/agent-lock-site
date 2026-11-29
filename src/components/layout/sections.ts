/** One page the bar links to. `details` ones sit in the bar's Details menu rather than on the bar itself. */
export type NavSection = { href: `/${string}`; label: string; details?: true };

/** Every section a reader can open, in the order the phone menu lists them. */
export const SECTIONS: readonly NavSection[] = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/families", label: "Sub-agents" },
  { href: "/many-machines", label: "Many machines" },
  { href: "/openlanes", label: "OpenLanes" },
  { href: "/document", label: "Lock document", details: true },
  { href: "/ruby", label: "Ruby API", details: true },
  { href: "/commands", label: "Commands", details: true },
  { href: "/install", label: "Install" },
  { href: "/discussion", label: "Discussion" },
];

/** The sections on the bar itself. */
export const PRIMARY = SECTIONS.filter((section) => !section.details);

/** The sections behind the bar's Details menu. */
export const DETAILS = SECTIONS.filter((section) => section.details);
