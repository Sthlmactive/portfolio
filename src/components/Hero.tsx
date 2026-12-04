import type { CSSProperties } from "react";
import Link from "next/link";
import EmailCapture from "@/components/EmailCapture";
import { site } from "@/content/site";

type DelayStyle = CSSProperties & { "--delay": string };

function delay(seconds: number): DelayStyle {
  return { "--delay": `${seconds}s` };
}

export default function Hero() {
  return (
    <section className="hero">
      {/* Center */}
      <div className="hero-center">
        <p className="hero-kicker fade-rise" style={delay(0.85)}>
          {site.hero.kicker}
        </p>

        <h1 className="hero-name fade-rise" style={delay(0.95)}>
          {site.hero.headline}
        </h1>

        <EmailCapture delay={1.05} />

        <Link
          className="hero-builds-link fade-rise"
          style={delay(1.15)}
          href={site.hero.buildsLink.href}
        >
          {site.hero.buildsLink.label}
          <span className="hero-builds-link-arrow" aria-hidden="true">
            →
          </span>
        </Link>
      </div>
    </section>
  );
}
