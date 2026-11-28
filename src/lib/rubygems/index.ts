import { cacheLife } from "next/cache";
import { parseRelease } from "./parse";
import type { Release } from "./parse";

export type { Release } from "./parse";

const ENDPOINT = "https://rubygems.org/api/v1/gems/agent-lock.json";

/**
 * The version `gem install agent-lock` would fetch right now. Asked of RubyGems
 * and cached for hours, so the page never states a version by hand.
 *
 * @returns null when RubyGems cannot be reached; the page then shows no version
 */
export async function latestRelease(): Promise<Release | null> {
  "use cache";
  cacheLife("hours");

  try {
    const response = await fetch(ENDPOINT, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) return null;
    return parseRelease(await response.json());
  } catch {
    return null;
  }
}
