"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

// Adds `in-view` once the element scrolls into view (one shot), which drives
// the shared .tl-line mask and .reveal fade. Children are server rendered, so
// every word is in the HTML before any animation runs.
export default function Reveal({
  as: Tag = "section",
  className,
  style,
  id,
  ariaLabel,
  children,
}: {
  as?: "section" | "div" | "header";
  className?: string;
  style?: CSSProperties;
  id?: string;
  ariaLabel?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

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
      { rootMargin: "0px 0px -18% 0px", threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as React.RefObject<never>}
      className={className}
      style={style}
      id={id}
      aria-label={ariaLabel}
    >
      {children}
    </Tag>
  );
}
