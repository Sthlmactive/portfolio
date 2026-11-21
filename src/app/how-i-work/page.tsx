import Reveal from "@/components/Reveal";
import AgentFlip from "@/components/hiw/AgentFlip";
import EmailCapture from "@/components/EmailCapture";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(site.pages.howIWork);

const hiw = site.howIWork;

export default function HowIWorkPage() {
  return (
    <main className="hiw">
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
