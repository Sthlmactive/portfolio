import type { Metadata } from "next";
import { site, type PageMeta } from "@/content/site";

// Full metadata for a page: canonical URL plus Open Graph and Twitter fields.
// Share images come from each segment's opengraph-image / twitter-image file,
// which Next.js injects on top of these fields.
// The root layout passes `canonical: false`, so routes without their own
// metadata (the 404 page) never inherit the home page's canonical URL.
export function pageMetadata(
  page: PageMeta,
  { canonical = true }: { canonical?: boolean } = {},
): Metadata {
  return {
    title: page.title,
    description: page.description,
    ...(canonical ? { alternates: { canonical: page.path } } : {}),
    openGraph: {
      type: "website",
      ...(canonical ? { url: page.path } : {}),
      siteName: site.name,
      locale: "en_US",
      title: page.title,
      description: page.description,
    },
    twitter: {
      card: "summary_large_image",
      title: page.title,
      description: page.description,
    },
  };
}
