import { ImageResponse } from "next/og";
import { site } from "@/content/site";

// Shared renderer for every opengraph-image / twitter-image route: the site's
// dark background and bone text, "Oskar Tang" small on top, the page's
// headline large. Images are generated at build time.

export const ogSize = { width: 1200, height: 630 };

const INK = "#0a0a0c";
const BONE = "#f2f1ec";
const MUTED = "#75757c";

// Fetches a Google font as TTF, subset to the given text. Returns null on any
// failure, so the image falls back to the built in font instead of breaking.
async function loadGoogleFont(
  family: string,
  weight: number,
  text: string,
): Promise<ArrayBuffer | null> {
  try {
    const url = `https://fonts.googleapis.com/css2?family=${family}:wght@${weight}&text=${encodeURIComponent(text)}`;
    const css = await (await fetch(url)).text();
    const src = css.match(
      /src: url\((.+?)\) format\('(opentype|truetype)'\)/,
    )?.[1];
    if (!src) return null;
    const res = await fetch(src);
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

export async function renderShareImage(headline: string) {
  const small = site.name;
  const foot = site.url.replace(/^https?:\/\//, "");
  const [archivo, mono] = await Promise.all([
    loadGoogleFont("Archivo", 900, headline.toUpperCase()),
    loadGoogleFont("Space+Mono", 400, `${small}${foot}`.toUpperCase()),
  ]);

  const fonts = [
    archivo && { name: "Archivo", data: archivo, weight: 900 as const, style: "normal" as const },
    mono && { name: "Space Mono", data: mono, weight: 400 as const, style: "normal" as const },
  ].filter((f) => f !== null);

  // Longer headlines step down so they stay within the frame.
  const size = headline.length > 40 ? 84 : headline.length > 20 ? 104 : 150;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: INK,
          color: BONE,
        }}
      >
        <div
          style={{
            display: "flex",
            fontFamily: mono ? "Space Mono" : undefined,
            fontSize: 26,
            letterSpacing: "0.3em",
            textTransform: "uppercase",
            color: BONE,
          }}
        >
          {small}
        </div>
        <div
          style={{
            display: "flex",
            fontFamily: archivo ? "Archivo" : undefined,
            fontWeight: 900,
            fontSize: size,
            lineHeight: 0.92,
            letterSpacing: "-0.02em",
            textTransform: "uppercase",
            maxWidth: 1040,
          }}
        >
          {headline}
        </div>
        <div
          style={{
            display: "flex",
            fontFamily: mono ? "Space Mono" : undefined,
            fontSize: 20,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: MUTED,
          }}
        >
          {foot}
        </div>
      </div>
    ),
    { ...ogSize, fonts: fonts.length ? fonts : undefined },
  );
}
