import Timeline from "@/components/Timeline";
import About from "@/components/About";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(site.pages.story);

export default function StoryPage() {
  return (
    <main>
      <Timeline />
      <About />
    </main>
  );
}
