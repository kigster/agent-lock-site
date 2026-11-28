import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// One page, so one entry. No lastModified: a date stamped at build time would
// claim the page changed on every deploy.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${siteUrl()}/`, changeFrequency: "weekly", priority: 1 }];
}
