import { execFileSync } from "node:child_process";
import type { site } from "@/content/site";

type PageKey = keyof typeof site.pages;

// The copy for every page lives here, so a copy change dates every page.
const SITE_COPY = "src/content/site.ts";

// The files that make up each page, on top of SITE_COPY. A page counts as
// modified when the last commit touching any of them was made.
const PAGE_SOURCES: Record<PageKey, string[]> = {
  home: [
    "src/app/page.tsx",
    "src/components/Hero.tsx",
    "src/components/AgentOrbit.tsx",
  ],
  story: [
    "src/app/story/page.tsx",
    "src/components/Timeline.tsx",
    "src/components/About.tsx",
  ],
  builds: [
    "src/app/builds/page.tsx",
    "src/components/BuildList.tsx",
    "src/content/blueprints",
  ],
  howIWork: ["src/app/how-i-work/page.tsx", "src/components/hiw/AgentFlip.tsx"],
  books: ["src/app/books/page.tsx", "src/components/BookList.tsx"],
};

const BUILD_DATE = new Date().toISOString();
const cache = new Map<PageKey, string>();

// Last git commit date of the page's source files, read at build time. Falls
// back to the build date when git or the history is not available.
export function pageLastModified(page: PageKey): string {
  const cached = cache.get(page);
  if (cached) return cached;
  let date = BUILD_DATE;
  try {
    const out = execFileSync(
      "git",
      ["log", "-1", "--format=%cI", "--", SITE_COPY, ...PAGE_SOURCES[page]],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    ).trim();
    if (out) date = new Date(out).toISOString();
  } catch {
    // keep the build date
  }
  cache.set(page, date);
  return date;
}
