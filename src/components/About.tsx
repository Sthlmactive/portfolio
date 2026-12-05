"use client";

import { Fragment, useEffect, useRef, type CSSProperties } from "react";
import { site } from "@/content/site";

// lucide-react dropped brand/logo icons (Instagram, LinkedIn, …) for trademark
// reasons, so these are inline monochrome glyphs. They draw with currentColor,
// inheriting the chip's muted → bone hover transition.
function InstagramIcon() {
  return (
    <svg
      className="connect-chip-icon"
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg
      className="connect-chip-icon"
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

type DelayVar = CSSProperties & { "--d"?: string };
const d = (seconds: number): DelayVar => ({ "--d": `${seconds}s` });

const { about } = site;

export default function About() {
  const ref = useRef<HTMLElement>(null);

  // Reveal the section as it scrolls into view (one-shot) — same pattern
  // as the Timeline sections.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -18% 0px", threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="about" className="about" aria-label="About" ref={ref}>
      <p className="about-eyebrow reveal" style={d(0.22)}>
        {about.eyebrow}
      </p>

      {/* The lede sizes to the headline, so the body text runs to the same
          width as "FROM STOCKHOLM." and shares its left edge. */}
      <div className="about-lede">
        <h2 className="about-headline">
          {about.headline.map((line, i) => (
            // The space keeps extracted text readable; it renders nothing
            // between the block level lines.
            <Fragment key={i}>
              {i > 0 && " "}
              <span className="tl-mask">
                <span className="tl-line" style={d(i * 0.09)}>
                  {line}
                </span>
              </span>
            </Fragment>
          ))}
        </h2>

        <div className="about-body">
          {about.paragraphs.map((p, i) => (
            <p className="about-p reveal" key={i} style={d(0.32 + i * 0.12)}>
              {p}
            </p>
          ))}
        </div>
      </div>

      <div className="about-stack reveal" style={d(0.56)}>
        <p className="about-stack-label">{about.stackLabel}</p>
        <p className="about-stack-list">{about.stack.join(" · ")}</p>
      </div>

      <div className="about-stack reveal" style={d(0.62)}>
        <p className="about-stack-label">{about.recognitionLabel}</p>
        <ul className="about-recognition">
          {about.recognition.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <div className="about-stack reveal" style={d(0.68)}>
        <p className="about-stack-label">{about.connectLabel}</p>
        <div className="about-connect-row">
          <a
            className="connect-chip"
            href={site.links.instagram}
            target="_blank"
            rel="noopener noreferrer"
          >
            <InstagramIcon />
            <span>Instagram</span>
          </a>
          <a
            className="connect-chip"
            href={site.links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            <LinkedinIcon />
            <span>LinkedIn</span>
          </a>
        </div>
      </div>

      <p className="about-meta reveal" style={d(0.8)}>
        {about.meta}
      </p>
    </section>
  );
}
