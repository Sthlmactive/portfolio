import BuildList from "@/components/BuildList";
import JsonLd from "@/components/JsonLd";
import { absoluteUrl, allBuilds, site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumb, graph, personId } from "@/lib/structuredData";

export const metadata = pageMetadata(site.pages.builds);

const itemList = {
  "@type": "ItemList",
  "@id": `${absoluteUrl(site.pages.builds.path)}#itemlist`,
  name: "Builds by Oskar Tang",
  url: absoluteUrl(site.pages.builds.path),
  numberOfItems: allBuilds.length,
  itemListElement: allBuilds.map((build, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "CreativeWork",
      name: build.name,
      description: build.jsonLdDescription ?? build.description,
      dateCreated: build.year,
      creator: { "@id": personId },
      ...(build.links[0] ? { url: build.links[0].href } : {}),
    },
  })),
};

const structuredData = graph(itemList, breadcrumb(site.pages.builds));

export default function BuildsPage() {
  const { builds } = site;
  return (
    <main className="builds">
      <JsonLd data={structuredData} />
      <header className="builds-head">
        <p className="builds-eyebrow">{builds.eyebrow}</p>
        <h1 className="builds-title">{builds.title}</h1>
        <p className="builds-sub">{builds.sub}</p>
      </header>

      <BuildList />
    </main>
  );
}
