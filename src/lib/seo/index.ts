import { SITE } from "@/lib/site";

/**
 * What search engines read about the site beyond its tags: a WebSite, and the
 * gem as a SoftwareApplication. Google uses these for richer results, such as
 * the price, the platform and the version shown beside the link.
 *
 * @param baseUrl the site's address, without a trailing slash
 * @returns a schema.org graph, ready for JSON.stringify
 */
export function structuredData(baseUrl: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: `${baseUrl}/`,
        name: SITE.name,
        description: SITE.description,
        inLanguage: "en",
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${baseUrl}/#software`,
        name: SITE.name,
        description: SITE.description,
        url: `${baseUrl}/`,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "macOS, Linux, Windows",
        softwareVersion: SITE.version,
        downloadUrl: SITE.rubygems,
        installUrl: SITE.rubygems,
        softwareHelp: SITE.docs,
        releaseNotes: SITE.changelog,
        sameAs: [SITE.github, SITE.rubygems],
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
    ],
  };
}

/**
 * The graph as the body of a <script type="application/ld+json">. A "<" is
 * escaped so no value can close the script tag early.
 *
 * @param baseUrl the site's address, without a trailing slash
 * @returns the script's text
 */
export function structuredDataScript(baseUrl: string): string {
  return JSON.stringify(structuredData(baseUrl)).replace(/</g, "\\u003c");
}
