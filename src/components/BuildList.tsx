"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Blueprint from "@/components/Blueprint";
import { blueprints } from "@/content/blueprints";
import { site, type Build } from "@/content/site";

// The list itself lives in src/content/site.ts (site.builds.groups). Layout
// reads from it, so adding or reordering a build needs no markup changes here.
// Numbering continues across groups.
type IndexVar = CSSProperties & { "--i"?: number };

// Global index per build, so numbering continues across groups.
const GROUPS = (() => {
  let n = 0;
  return site.builds.groups.map((group) => ({
    label: group.label,
    rows: group.builds.map((build) => ({ build, i: n++ })),
  }));
})();

export default function BuildList() {
  const ref = useRef<HTMLDivElement>(null);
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
    <div className="build-groups" ref={ref}>
      {GROUPS.map((group) => (
        <section className="build-group" key={group.label}>
          <h2 className="build-group-label">{group.label}</h2>
          <ul className="build-list">
            {group.rows.map(({ build, i }, gi) => (
              <BuildRow
                key={build.name}
                build={build}
                index={i}
                stagger={gi}
                open={openIndex === i}
                onToggle={() => toggle(i)}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function BuildRow({
  build,
  index: i,
  stagger,
  open,
  onToggle,
}: {
  build: Build;
  index: number;
  stagger: number;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <li
      className="build-row"
      key={build.name}
      data-open={open ? "" : undefined}
      style={{ "--i": stagger } as IndexVar}
    >
      <button
        type="button"
        className="build-head"
        aria-expanded={open}
        onClick={onToggle}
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

          {build.blueprint && (
            <Blueprint blueprint={blueprints[build.blueprint]} />
          )}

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
}
