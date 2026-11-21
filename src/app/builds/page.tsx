import BuildList from "@/components/BuildList";
import JsonLd from "@/components/JsonLd";
import { absoluteUrl, allBuilds, site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(site.pages.builds);

const itemList = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Builds by Oskar Tang",
  url: absoluteUrl(site.pages.builds.path),
  numberOfItems: allBuilds.length,
  itemListElement: allBuilds.map((build, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "CreativeWork",
      name: build.name,
      description: build.description,
      dateCreated: build.year,
      creator: { "@id": absoluteUrl("/#person") },
      ...(build.links[0] ? { url: build.links[0].href } : {}),
    },
  })),
};

export default function BuildsPage() {
  const { builds } = site;
  return (
    <main className="builds">
      <JsonLd data={itemList} />
      <header className="builds-head">
        <p className="builds-eyebrow">{builds.eyebrow}</p>
        <h1 className="builds-title">{builds.title}</h1>
        <p className="builds-sub">{builds.sub}</p>
      </header>

      <BuildList />
    </main>
  );
}
