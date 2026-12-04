import AgentOrbit from "@/components/AgentOrbit";
import Hero from "@/components/Hero";
import JsonLd from "@/components/JsonLd";
import { site } from "@/content/site";
import { pageLastModified } from "@/lib/lastModified";
import { pageMetadata } from "@/lib/metadata";
import { graph, personId, webPage } from "@/lib/structuredData";

export const metadata = pageMetadata(site.pages.home);

const structuredData = graph(
  webPage("ProfilePage", site.pages.home, pageLastModified("home"), {
    mainEntity: { "@id": personId },
  }),
);

export default function Home() {
  return (
    <main>
      <JsonLd data={structuredData} />
      {/* Must come right before the hero: the CSS lifts `.agent-orbit + .hero`. */}
      <AgentOrbit />
      <Hero />
    </main>
  );
}
