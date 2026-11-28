/** Names and links the whole site shares, so none of them is typed twice. */
export const SITE = {
  name: "agent-lock",
  title: "agent-lock: advisory locks for coding agents",
  description:
    "Advisory file and directory locks for AI coding agents that share a checkout or a branch. " +
    "One command to run before writing, and one reply that says who holds the scope, since when, and why.",
  github: "https://github.com/kigster/agent-lock",
  readme: "https://github.com/kigster/agent-lock#readme",
  changelog: "https://github.com/kigster/agent-lock/blob/main/CHANGELOG.md",
  rubygems: "https://rubygems.org/gems/agent-lock",
  apiDocs: "https://kigster.github.io/agent-lock/",
  openlanes: "https://github.com/kigster/openlanes",
} as const;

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
