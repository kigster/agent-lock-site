// The hero types these one after the other; everywhere else reads them as one sentence.
const HEADLINE = ["lock acquired", "conflict avoided"] as const;

// The release the site describes. RubyGems, not this, decides the version the
// header shows; this one names the release notes and the structured data.
const VERSION = "5.0.0";
const GITHUB = "https://github.com/kigster/agent-lock";

/** Names and links the whole site shares, so none of them is typed twice. */
export const SITE = {
  name: "agent-lock",
  domain: "agent-lock.dev",
  title: "agent-lock: advisory locks for coding agents",
  headline: HEADLINE.join(", "),
  headlineLines: HEADLINE,
  // What search results show under the title: Google cuts anything past 160 characters.
  summary:
    "Advisory file and directory locks for AI coding agents that share a checkout. One command before writing; one reply that says who holds it, since when, and why.",
  description:
    "Advisory file and directory locks for AI coding agents that share a checkout or a branch. " +
    "One command to run before writing, and one reply that says who holds the scope, since when, and why. Works across machines using Redis as a backend.",
  github: GITHUB,
  skill: `${GITHUB}/blob/main/skills/agent-lock/SKILL.md`,
  docs: "https://kigster.github.io/agent-lock/",
  changelog: `${GITHUB}/blob/main/CHANGELOG.md`,
  release: `${GITHUB}/releases/tag/v${VERSION}`,
  rubygems: "https://rubygems.org/gems/agent-lock",
  openlanes: "https://openlanes.ai",
  version: VERSION
} as const;

/**
 * What a link needs besides its address. A link that leaves the site opens in
 * a new tab, and tells the other site nothing about where it was opened from.
 *
 * @param href the link's address
 * @returns the attributes to spread onto the anchor: none for a link within the site
 */
export function linkTarget(href: string | undefined): { target?: "_blank"; rel?: "noopener noreferrer" } {
  return href && /^https?:\/\//.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

type Env = Record<string, string | undefined>;

/**
 * Where the site is served from. Until it has a domain of its own, that is the
 * production URL Vercel assigns; `NEXT_PUBLIC_SITE_URL` overrides it.
 */
export function siteUrl(env: Env = process.env): string {
  if (env.NEXT_PUBLIC_SITE_URL) return env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "");
  if (env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}
