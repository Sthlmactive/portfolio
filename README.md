# oskartang.com

The personal site of Oskar Tang: founder in Stockholm, building BackingNordics and running it as a one person enterprise. Built with Next.js (App Router), deployed on Vercel.

Pages: `/` (hero and email signup), `/story` (timeline and about), `/builds`, `/how-i-work`, `/books`. Machine readable: `/llms.txt`, `/sitemap.xml`, `/robots.txt`, JSON-LD in every page, and a share image per page.

## Where the content lives

All copy is in one file: **`src/content/site.ts`**.

Components, `/llms.txt`, the structured data, the sitemap and the share images all read from it, so updating the site is a single file change. Page titles, descriptions and share image headlines are in `site.pages`.

### Add a build

Add an entry to the right group in `site.builds.groups` (`The AI company`, `Ventures` or `Tools`). Numbering continues across groups automatically.

```ts
{
  name: "Project name",
  teaser: "Short line, always visible.",
  description: "Longer line, shown when the row opens.",
  stack: ["NEXT.JS", "SUPABASE"], // first 4 are shown
  year: "2026",
  status: "LIVE", // "LIVE" | "BUILDING" | "ARCHIVED"
  statusLabel: "LIVE / INTERNAL USE", // optional visible label
  links: [{ label: "LIVE", href: "https://example.com" }], // or []
  repo: "private", // optional, shows a PRIVATE label
}
```

It appears on `/builds`, in `/llms.txt` and in the builds structured data.

### Add a chapter

Add an entry to `site.chapters` (newest first). The timeline rail adds a checkpoint for it by itself.

```ts
{
  index: "01 · 2027 → now",
  lines: ["FIRST LINE", "SECOND LINE"], // the big name, one entry per line
  desc: "What it is.",
  proof: "Optional proof line under the description.",
  status: "Live",
  year: "2027", // shown on the rail
  links: [{ label: "www.example.com", href: "https://example.com" }],
}
```

## Copy rules

These apply to every visible string, including `/llms.txt` and the share images.

1. No em dashes, no hyphens used as connectors, no underscores. Use commas, periods, colons or parentheses instead. Never use the words "deals" or "affiliate".
2. No traction anywhere: no customer counts, revenue, ARR, user numbers or growth figures for any venture. The only figure allowed on the whole site is "over 10M SEK in sales generated".
3. Never name the company where Oskar worked in sales. Never describe BackingNordics as free, supplier funded, or as having signed supplier partners. Never use the word "courses" about Cohortz.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Production build and checks:

```bash
npm run lint
npm run build
npm run start
```

The email signup posts to `/api/subscribe`, which forwards to a Zapier webhook set in `ZAPIER_SUBSCRIBE_WEBHOOK_URL` (put it in `.env.local` for local testing). Everything else works without environment variables. Share images fetch the Archivo and Space Mono fonts from Google Fonts at build time, and fall back to a built in font if that fails.
