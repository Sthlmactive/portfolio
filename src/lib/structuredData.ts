import {
  absoluteUrl,
  allBuilds,
  site,
  type Chapter,
  type PageMeta,
} from "@/content/site";

// Schema.org structured data, generated from the content file. The root layout
// renders the shared graph (Person, Organizations, WebSite) on every page;
// each page adds its own nodes, which point back to these by @id.

export const personId = absoluteUrl("/#person");
export const websiteId = absoluteUrl("/#website");
export const orgId = (url: string) => `${url}/#organization`;

type Node = Record<string, unknown>;

// Lookups into the page copy. They throw at build time, so a renamed chapter
// or build fails the build instead of silently dropping data.
function chapter(name: string): Chapter {
  const ch = site.chapters.find(
    (c) => c.lines.join(c.joinLines ? "" : " ") === name,
  );
  if (!ch) throw new Error(`structuredData: no Story chapter "${name}"`);
  return ch;
}

function build(name: string) {
  const b = allBuilds.find((x) => x.name === name);
  if (!b) throw new Error(`structuredData: no build "${name}"`);
  return b;
}

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

// description and foundingDate per organization, from the Story chapters and
// the Ventures builds.
function orgDetails(name: string): { description: string; foundingDate: string } {
  switch (name) {
    case "BackingNordics": {
      const ch = chapter("BackingNordics");
      return { description: ch.desc, foundingDate: ch.year };
    }
    case "Sthlmactive": {
      const now = chapter("Sthlmactive");
      const v1 = chapter("Sthlmactive V1");
      // "Creating buying power for SMEs on software, so even …" → its first clause.
      const v1Line = `Started in ${v1.year}, ${lowerFirst(v1.desc.split(",")[0])}.`;
      return {
        description: [now.desc, now.proof, v1Line].filter(Boolean).join(" "),
        foundingDate: v1.year,
      };
    }
    case "Cohortz": {
      const b = build("Cohortz");
      return {
        description: b.jsonLdDescription ?? b.description,
        foundingDate: b.year,
      };
    }
    default:
      throw new Error(`structuredData: no details for organization "${name}"`);
  }
}

export function graph(...nodes: Node[]) {
  return { "@context": "https://schema.org", "@graph": nodes };
}

export const sharedGraph = graph(
  {
    "@type": "Person",
    "@id": personId,
    name: site.name,
    url: site.url,
    // The root share image; there is no portrait in the repo.
    image: absoluteUrl("/opengraph-image"),
    jobTitle: site.jobTitle,
    description: site.summary,
    address: {
      "@type": "PostalAddress",
      addressLocality: site.location.city,
      addressCountry: site.location.countryCode,
    },
    worksFor: site.organizations.map((org) => ({ "@id": orgId(org.url) })),
    sameAs: [site.links.linkedin, site.links.instagram],
    award: site.about.recognition,
    knowsAbout: site.knowsAbout,
  },
  ...site.organizations.map((org) => ({
    "@type": "Organization",
    "@id": orgId(org.url),
    name: org.name,
    url: org.url,
    ...orgDetails(org.name),
    founder: { "@id": personId },
  })),
  {
    "@type": "WebSite",
    "@id": websiteId,
    name: site.name,
    url: site.url,
    inLanguage: "en",
    author: { "@id": personId },
    publisher: { "@id": personId },
  },
);

const pageUrl = (page: PageMeta) => absoluteUrl(page.path);
const breadcrumbId = (page: PageMeta) => `${pageUrl(page)}#breadcrumb`;

/** Home > Page, named from the page title ("Story · Oskar Tang" → "Story"). */
export function breadcrumb(page: PageMeta): Node {
  return {
    "@type": "BreadcrumbList",
    "@id": breadcrumbId(page),
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: absoluteUrl(site.pages.home.path),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: page.title.split(" · ")[0],
        item: pageUrl(page),
      },
    ],
  };
}

/** The page itself (WebPage, ProfilePage, …), part of the WebSite. */
export function webPage(
  type: string,
  page: PageMeta,
  dateModified: string,
  extra: Node = {},
): Node {
  const isHome = page.path === site.pages.home.path;
  return {
    "@type": type,
    "@id": `${pageUrl(page)}#webpage`,
    url: pageUrl(page),
    name: page.title,
    description: page.description,
    inLanguage: "en",
    isPartOf: { "@id": websiteId },
    ...(isHome ? {} : { breadcrumb: { "@id": breadcrumbId(page) } }),
    dateModified,
    ...extra,
  };
}
