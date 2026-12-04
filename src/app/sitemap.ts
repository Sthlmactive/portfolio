import type { MetadataRoute } from "next";
import { absoluteUrl, site } from "@/content/site";
import { pageLastModified } from "@/lib/lastModified";

const PAGES = [
  { key: "home", priority: 1 },
  { key: "story", priority: 0.8 },
  { key: "builds", priority: 0.9 },
  { key: "howIWork", priority: 0.8 },
  { key: "books", priority: 0.4 },
] as const;

// lastModified is the last commit to each page's source files, not the build
// time, so a deploy alone does not mark every page as changed.
export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map(({ key, priority }) => ({
    url: absoluteUrl(site.pages[key].path),
    lastModified: pageLastModified(key),
    changeFrequency: "monthly",
    priority,
  }));
}
