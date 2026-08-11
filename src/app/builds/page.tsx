import type { Metadata } from "next";
import BuildList from "@/components/BuildList";

const PAGE_TITLE = "Builds · Oskar Tang";
const PAGE_DESCRIPTION =
  "The systems I have built so one person can run an entire enterprise.";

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

export default function BuildsPage() {
  return (
    <main className="builds">
      <header className="builds-head">
        <p className="builds-eyebrow">Selected work</p>
        <h1 className="builds-title">Builds</h1>
        <p className="builds-sub">
          Products, tools, and experiments. Shipped and in progress.
        </p>
      </header>

      <BuildList />
    </main>
  );
}
