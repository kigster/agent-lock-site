import type { MetadataRoute } from "next";
import { PAGES, pathFor } from "@/components/layout/pages";
import { siteUrl } from "@/lib/site";

// One entry per page: the hero at /, and each section at its own path. No
// lastModified: a date stamped at build time would claim every page changed
// on every deploy.
export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((page) => ({
    url: `${siteUrl()}${pathFor(page)}`,
    changeFrequency: "weekly",
    priority: page === "top" ? 1 : 0.8,
  }));
}
