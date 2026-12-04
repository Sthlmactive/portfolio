import Timeline from "@/components/Timeline";
import About from "@/components/About";
import JsonLd from "@/components/JsonLd";
import { site } from "@/content/site";
import { pageLastModified } from "@/lib/lastModified";
import { pageMetadata } from "@/lib/metadata";
import {
  breadcrumb,
  graph,
  personId,
  webPage,
} from "@/lib/structuredData";

export const metadata = pageMetadata(site.pages.story);

const structuredData = graph(
  webPage("ProfilePage", site.pages.story, pageLastModified("story"), {
    mainEntity: { "@id": personId },
  }),
  breadcrumb(site.pages.story),
);

export default function StoryPage() {
  return (
    <main>
      <JsonLd data={structuredData} />
      <Timeline />
      <About />
    </main>
  );
}
