/** What the site shows about the published gem. */
export type Release = {
  version: string;
  downloads: number;
};

/**
 * Read a RubyGems API reply, trusting none of it.
 *
 * @returns null when the reply is not a gem record
 */
export function parseRelease(payload: unknown): Release | null {
  if (typeof payload !== "object" || payload === null) return null;
  const { version, downloads } = payload as Record<string, unknown>;
  if (typeof version !== "string" || !/^\d+(\.\w+)+$/.test(version)) return null;
  return { version, downloads: typeof downloads === "number" ? downloads : 0 };
}
