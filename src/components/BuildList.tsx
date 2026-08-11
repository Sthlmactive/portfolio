"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

// ---------------------------------------------------------------------------
// Edit this list to add / remove / reorder projects. Layout reads from it —
// no markup changes needed below.
//   teaser:      short one liner, always visible at rest
//   description: longer line, revealed on hover (desktop) / tap (touch)
//   stack:       tags (display is capped to the first 4)
//   status:      "LIVE" | "BUILDING" | "ARCHIVED"
//   links:       clickable links, e.g. { label: "LIVE" | "SOURCE", href }.
//                Empty array for none. Renders inline in the reveal footer.
//   repo:        "public" | "private" | undefined. "private" shows a muted,
//                non-clickable PRIVATE label in the footer (repo exists, source
//                closed). To expose source instead, drop the repo field and add
//                a { label: "SOURCE", href } entry to links.
// Copy rule: no em dashes, no connector hyphens, no underscores in visible text.
// ---------------------------------------------------------------------------
type BuildStatus = "LIVE" | "BUILDING" | "ARCHIVED";
type BuildLink = { label: string; href: string };
type Build = {
  name: string;
  teaser: string;
  description: string;
  stack: string[];
  year: string;
  status: BuildStatus;
  // Optional display override for the status label. Color, dot, and casing still
  // come from `status` — this only changes the visible text (e.g. a "LIVE" build
  // that also wants to note "INTERNAL USE"). Keep it short; it must fit the
  // right-hand status column without shoving the year out of alignment.
  statusLabel?: string;
  links: BuildLink[];
  repo?: "public" | "private";
};

const BUILDS: Build[] = [
  {
    name: "BackingNordics",
    teaser: "Finds suppliers, handles the buying, tracks every renewal.",
    description:
      "An entire procurement department, run by AI. It finds the suppliers, handles the buying, and keeps track of every contract and when it renews. The companies using it pay nothing, because the suppliers pay for access instead. Live today with real customers and signed partners.",
    stack: ["NEXT.JS", "TYPESCRIPT", "POSTGRES", "LLM"],
    year: "2026",
    status: "LIVE",
    links: [{ label: "LIVE", href: "https://backingnordics.com" }],
  },
  {
    name: "An AI marketing department",
    teaser: "Plans campaigns, ships them, then grades itself.",
    description:
      "Every day it searches for viral organic content, competitor news, and relevant new launches. It turns those market insights into campaigns, and then keeps watching them once they are live.",
    stack: ["NEXT.JS", "TYPESCRIPT", "LLM"],
    year: "2026",
    status: "LIVE",
    statusLabel: "LIVE / INTERNAL USE",
    links: [],
  },
  {
    name: "BackingNordics own CRM",
    teaser: "Every contact, every stage, first hello to signed.",
    description:
      "Our own CRM, tracking every funnel from first glance to signed deal. It connects everywhere, so we can see exactly where people drop off at each step.",
    stack: ["NEXT.JS", "SUPABASE", "MCP"],
    year: "2026",
    status: "LIVE",
    statusLabel: "LIVE / INTERNAL USE",
    links: [],
  },
  {
    name: "An intelligent email inbox",
    teaser: "Sorts the email, drafts the replies, briefs me each morning.",
    description:
      "Built into our email. Surfaces only what needs attention, drafts the replies in my voice every day, schedules the meetings, and handles the follow ups, so we spend less time managing email.",
    stack: ["NEXT.JS", "GMAIL API", "LLM"],
    year: "2026",
    status: "LIVE",
    statusLabel: "LIVE / INTERNAL USE",
    links: [],
  },
  {
    name: "AI GTM Engineer",
    teaser: "Finds who is worth talking to, and how to reach them.",
    description:
      "Finds the signals, finds the right person to contact, finds the right contact details, then drafts the email using what that person has actually been doing for the last 90 days.",
    stack: ["NEXT.JS", "PYTHON", "AUTOMATIONS"],
    year: "2026",
    status: "LIVE",
    statusLabel: "LIVE / INTERNAL USE",
    links: [],
  },
  {
    name: "The voice to text AI",
    teaser: "Talk and it writes. Nothing leaves the machine.",
    description:
      "Turns speech into clear, polished writing in every app on the Mac. Built on Apple Intelligence, so it runs on the machine.",
    stack: ["SWIFT", "SPEECHANALYZER", "FOUNDATIONMODELS", "AVAUDIOENGINE"],
    year: "2026",
    status: "LIVE",
    statusLabel: "LIVE / INTERNAL USE",
    links: [],
    repo: "private",
  },
  {
    name: "Sthlmactive",
    teaser: "Profiles, events, intros, for builders under 30.",
    description:
      "A private network for founders under 30 in Stockholm. Profiles, events, and introductions, for people building something before anyone has heard of them.",
    stack: ["NEXT.JS", "TAILWIND", "SUPABASE"],
    year: "2024",
    status: "LIVE",
    links: [{ label: "LIVE", href: "https://sthlmactive.se" }],
  },
  {
    name: "Content.io",
    teaser: "Kill the search for viral content.",
    description:
      "A content research engine for creators. You describe your niche, your location, and the brand you are building. The AI then finds creators like you, scans the last 90 days of their output, and returns a ranked list of what actually went viral. Instead of scrolling for hours looking for inspiration, you get proven formats you can rebuild for your own audience.",
    stack: ["AI", "CONTENT", "RESEARCH"],
    year: "2025",
    status: "LIVE",
    statusLabel: "LIVE / INTERNAL USE",
    links: [],
  },
  {
    name: "My boring game app",
    teaser: "Seven games, two languages, shipped.",
    description:
      "Didn't know what to do when I was bored, and there are no games on airplanes. So I put all the classic brain games in one boring app. Free, no ads, built for myself. Something to play at 30,000 feet and whenever else I have nothing to do.",
    stack: ["SWIFT", "NEXT.JS"],
    year: "2025",
    status: "LIVE",
    links: [],
  },
];

type IndexVar = CSSProperties & { "--i"?: number };

export default function BuildList() {
  const ref = useRef<HTMLUListElement>(null);
  // Touch-only expand state — one row open at a time. Ignored on hover devices,
  // where CSS `:hover` / `:focus-within` drives the reveal instead.
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  // Reveal each row as it scrolls into view (one-shot entrance).
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const rows = root.querySelectorAll<HTMLElement>(".build-row");
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 },
    );
    rows.forEach((r) => io.observe(r));
    return () => io.disconnect();
  }, []);

  const toggle = (i: number) =>
    setOpenIndex((cur) => (cur === i ? null : i));

  return (
    <ul className="build-list" ref={ref}>
      {BUILDS.map((build, i) => {
        const open = openIndex === i;
        return (
          <li
            className="build-row"
            key={build.name}
            data-open={open ? "" : undefined}
            style={{ "--i": i } as IndexVar}
          >
            <button
              type="button"
              className="build-head"
              aria-expanded={open}
              onClick={() => toggle(i)}
            >
              <span className="build-index" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>

              <span className="build-main">
                <span className="build-name">{build.name}</span>
                <span className="build-teaser">{build.teaser}</span>
              </span>

              <span className="build-meta">
                <span
                  className={`build-status build-status--${build.status.toLowerCase()}`}
                >
                  <span className="build-status-dot" aria-hidden="true" />
                  {build.statusLabel ?? build.status}
                </span>
                <span className="build-year">{build.year}</span>
              </span>

              <span className="build-arrow" aria-hidden="true">
                ↗
              </span>
            </button>

            <div className="build-reveal">
              <div className="build-reveal-inner">
                <p className="build-desc">{build.description}</p>

                {build.stack.length > 0 && (
                  <ul className="build-stack" aria-label="Stack">
                    {build.stack.slice(0, 4).map((tag) => (
                      <li className="build-tag" key={tag}>
                        {tag}
                      </li>
                    ))}
                  </ul>
                )}

                {(build.links.length > 0 || build.repo === "private") && (
                  <div className="build-links">
                    {build.links.map((link) => (
                      <a
                        className="build-link"
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {link.label}
                        <span aria-hidden="true">↗</span>
                      </a>
                    ))}
                    {build.repo === "private" && (
                      <span className="build-private">Private</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
