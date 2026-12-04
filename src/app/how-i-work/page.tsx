import Reveal from "@/components/Reveal";
import AgentFlip from "@/components/hiw/AgentFlip";
import EmailCapture from "@/components/EmailCapture";
import JsonLd from "@/components/JsonLd";
import { site } from "@/content/site";
import { pageLastModified } from "@/lib/lastModified";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumb, graph, orgId, webPage } from "@/lib/structuredData";

export const metadata = pageMetadata(site.pages.howIWork);

// The page is about the two companies the agents run.
const ABOUT = ["BackingNordics", "Sthlmactive"];

const structuredData = graph(
  webPage("WebPage", site.pages.howIWork, pageLastModified("howIWork"), {
    about: site.organizations
      .filter((org) => ABOUT.includes(org.name))
      .map((org) => ({ "@id": orgId(org.url) })),
  }),
  breadcrumb(site.pages.howIWork),
);

const hiw = site.howIWork;

export default function HowIWorkPage() {
  return (
    <main className="hiw">
      <JsonLd data={structuredData} />
      <AgentFlip
        eyebrow={hiw.eyebrow}
        headline={hiw.headline}
        switchLabel={hiw.switchLabel}
        companies={hiw.companies}
      />

      <Reveal className="story-closer hiw-close" ariaLabel={hiw.close.headline}>
        <h2 className="story-closer-head">
          <span className="tl-mask">
            <span className="tl-line">{hiw.close.headline}</span>
          </span>
        </h2>
        <EmailCapture
          className="hero-cta reveal"
          delay={0.3}
          label={hiw.close.signupLine}
          page="how-i-work"
        />
      </Reveal>
    </main>
  );
}
