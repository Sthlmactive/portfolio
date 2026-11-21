import type { MetadataRoute } from "next";
import { absoluteUrl, site } from "@/content/site";

const PAGES = [
  { page: site.pages.home, priority: 1 },
  { page: site.pages.story, priority: 0.8 },
  { page: site.pages.builds, priority: 0.9 },
  { page: site.pages.howIWork, priority: 0.8 },
  { page: site.pages.books, priority: 0.4 },
];

// No lastModified: a build time date would tell crawlers every page changed
// on every deploy.
export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map(({ page, priority }) => ({
    url: absoluteUrl(page.path),
    changeFrequency: "monthly",
    priority,
  }));
}
