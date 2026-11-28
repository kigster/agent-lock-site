/** Names and links the whole site shares, so none of them is typed twice. */
export const SITE = {
  name: "agent-lock",
  title: "agent-lock: advisory locks for coding agents",
  headline: "Share, don’t fight.",
  description:
    "Advisory file and directory locks for AI coding agents that share a checkout or a branch. " +
    "One command to run before writing, and one reply that says who holds the scope, since when, and why.",
  github: "https://github.com/kigster/agent-lock",
  docs: "https://kigster.github.io/agent-lock/",
  changelog: "https://github.com/kigster/agent-lock/blob/main/CHANGELOG.md",
  rubygems: "https://rubygems.org/gems/agent-lock",
  openlanes: "https://github.com/kigster/openlanes",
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
