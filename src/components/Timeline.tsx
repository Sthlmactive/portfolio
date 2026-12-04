"use client";

import Link from "next/link";
import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { site, type Chapter } from "@/content/site";

type DelayVar = CSSProperties & { "--d"?: string };
const d = (seconds: number): DelayVar => ({ "--d": `${seconds}s` });

const CHAPTERS: Chapter[] = site.chapters;

// Supporting elements reveal after the name has masked up.
const REVEAL_DELAYS = {
  index: 0.25,
  desc: 0.37,
  proof: 0.43,
  link: 0.49,
  status: 0.55,
  cta: 0.67,
};

// One checkpoint per chapter, evenly spaced top to bottom, computed from the
// chapter count. A dot lights up once the rail scroll progress passes it.
const CHECKPOINTS = CHAPTERS.map((_, i) =>
  CHAPTERS.length > 1 ? i / (CHAPTERS.length - 1) : 0,
);

export default function Timeline() {
  const blockRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  const checkpointRefs = useRef<(HTMLElement | null)[]>([]);
  const closerRef = useRef<HTMLElement>(null);
  const [activeYear, setActiveYear] = useState(CHAPTERS[0].year);

  // Reveal sections as they scroll into view (one-shot).
  useEffect(() => {
    const targets = [
      introRef.current,
      ...chapterRefs.current.filter(Boolean),
      closerRef.current,
    ].filter(Boolean) as HTMLElement[];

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

    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  // Track which chapter owns the viewport centre → drives the rail year.
  useEffect(() => {
    const targets = chapterRefs.current.filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const year = entry.target.getAttribute("data-year");
            if (year) setActiveYear(year);
          }
        }
      },
      // A thin band across the viewport centre.
      { rootMargin: "-50% 0px -50% 0px", threshold: 0 },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  // Scroll progress through the whole timeline block → fill + dot.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const block = blockRef.current;
      if (!block) return;
      const rect = block.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const scrolled = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
      const progress = total > 0 ? scrolled / total : 0;
      // Scoped to :root so both the desktop rail fill and the mobile
      // left-edge progress bar read from the same value.
      document.documentElement.style.setProperty(
        "--progress",
        progress.toFixed(4),
      );
      // Light each checkpoint once progress passes its threshold.
      const dots = checkpointRefs.current;
      for (let i = 0; i < dots.length; i++) {
        dots[i]?.classList.toggle("lit", progress >= CHECKPOINTS[i]);
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section id="story" className="story" aria-label="Story">
      {/* Mobile-only fixed progress bar on the left screen edge */}
      <div className="tl-edge" aria-hidden="true">
        <span className="tl-edge-fill" />
      </div>

      {/* Intro */}
      <div className="story-intro" ref={introRef}>
        <p className="story-eyebrow">The story so far</p>
        <h1 className="story-headline">
          {site.story.headline.map((line, i) => (
            // The space keeps extracted text readable ("Sold. Built."); it
            // renders nothing between the block level lines.
            <Fragment key={i}>
              {i > 0 && " "}
              <span className="tl-mask">
                <span className="tl-line" style={d(i * 0.09)}>
                  {line}
                </span>
              </span>
            </Fragment>
          ))}
        </h1>
        <div className="story-scroll">
          <span className="swipe-bar" aria-hidden="true" />
          <span>{site.story.scroll}</span>
        </div>
      </div>

      {/* Timeline block: rail + chapters */}
      <div className="tl-block" ref={blockRef}>
        <div className="tl-rail">
          <div className="tl-rail-inner">
            <span key={activeYear} className="tl-year">
              {activeYear}
            </span>
            <span className="tl-track">
              <span className="tl-fill" />
              {CHECKPOINTS.map((threshold, i) => (
                <span
                  key={i}
                  ref={(el) => {
                    checkpointRefs.current[i] = el;
                  }}
                  className="tl-checkpoint"
                  style={{ top: `${threshold * 100}%` }}
                />
              ))}
              <span className="tl-dot" />
            </span>
          </div>
        </div>

        <div className="tl-chapters">
          {CHAPTERS.map((ch, i) => (
            <article
              key={ch.index}
              className="tl-chapter"
              data-year={ch.year}
              ref={(el) => {
                chapterRefs.current[i] = el;
              }}
            >
              <p className="tl-index reveal" style={d(REVEAL_DELAYS.index)}>
                {ch.index}
              </p>
              <h3 className="tl-name">
                {ch.lines.map((line, li) => (
                  <Fragment key={li}>
                    {li > 0 && !ch.joinLines && " "}
                    <span className="tl-mask">
                      <span className="tl-line" style={d(li * 0.09)}>
                        {line}
                      </span>
                    </span>
                  </Fragment>
                ))}
              </h3>
              <p className="tl-desc reveal" style={d(REVEAL_DELAYS.desc)}>
                {ch.desc}
              </p>
              {ch.proof && (
                <p className="tl-proof reveal" style={d(REVEAL_DELAYS.proof)}>
                  {ch.proof}
                </p>
              )}
              {ch.links && ch.links.length > 0 && (
                <p className="tl-link reveal" style={d(REVEAL_DELAYS.link)}>
                  {ch.links.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {link.label}
                    </a>
                  ))}
                </p>
              )}
              {ch.status && (
                <p className="tl-status reveal" style={d(REVEAL_DELAYS.status)}>
                  <span className="tl-status-dot" aria-hidden="true" />
                  {ch.status}
                </p>
              )}
              {ch.buildsCta && (
                // Reveal wrapper keeps .reveal's transition off the link, so
                // the link's own border-color hover transition stays intact.
                <div className="reveal" style={d(REVEAL_DELAYS.cta)}>
                  <Link href="/builds" className="builds-link">
                    <span>{site.story.buildsCta}</span>
                    <span className="builds-link-arrow" aria-hidden="true">
                      →
                    </span>
                  </Link>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>

      {/* Closer */}
      <section className="story-closer" ref={closerRef}>
        <h2 className="story-closer-head">
          <span className="tl-mask">
            <span className="tl-line">{site.story.closer}</span>
          </span>
        </h2>
      </section>
    </section>
  );
}
