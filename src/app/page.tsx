import Hero from "@/components/Hero";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(site.pages.home);

export default function Home() {
  return (
    <main>
      <Hero />
    </main>
  );
}
