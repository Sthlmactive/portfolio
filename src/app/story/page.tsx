import type { Metadata } from "next";
import Timeline from "@/components/Timeline";
import About from "@/components/About";

const PAGE_TITLE = "Story · Oskar Tang";
const PAGE_DESCRIPTION = "The work, the roadmap, and what I am building.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
  },
};

export default function StoryPage() {
  return (
    <main>
      <Timeline />
      <About />
    </main>
  );
}
