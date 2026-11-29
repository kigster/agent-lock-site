/** The Google Tag Manager container the site reports to. */
export const GTM_ID = "GTM-P98MBGLN";

type Env = Record<string, string | undefined>;

/**
 * Whether this build loads Google Tag Manager. Only Vercel's production
 * deployment does, so previews, `next dev` and the Cypress runs never count
 * as visits to the real site.
 *
 * @param env the environment the build sees
 * @returns true on the production deployment
 */
export function tagManagerEnabled(env: Env = process.env): boolean {
  return env.VERCEL_ENV === "production";
}
