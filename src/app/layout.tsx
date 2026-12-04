import type { Metadata } from "next";
import { Archivo, Space_Mono } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import Loader from "@/components/Loader";
import Header from "@/components/Header";
import FloatingIsland from "@/components/FloatingIsland";
import { Analytics } from "@vercel/analytics/next";
import JsonLd from "@/components/JsonLd";
import { site } from "@/content/site";
import { PAGE_LOADER_FLAG } from "@/lib/loaderFlag";
import { pageMetadata } from "@/lib/metadata";
import { sharedGraph } from "@/lib/structuredData";

// Runs before first paint. Other pages: skip the loader (and reveal the hero
// immediately) when it has already played this session, or when reduced
// motion is preferred, so the loader never flashes on those loads. The home
// page never reads the session flag: the agent orbit (AgentOrbit) is its
// intro and plays on every load, so the loader is hidden, `orbit-intro` marks
// the load, and the orbit reveals the hero itself. Reduced motion skips it.
const noFlashScript = `(function(){try{var d=document.documentElement;var home=location.pathname==='/';var skip=(!home&&sessionStorage.getItem('${PAGE_LOADER_FLAG}'))||window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(skip){d.classList.add('hero-revealed','loader-done');}else if(home){d.classList.add('loader-done','orbit-intro');}}catch(e){}})();`;

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["400", "500", "900"],
  display: "swap",
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  ...pageMetadata(site.pages.home, { canonical: false }),
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
};

// Without JavaScript nothing scroll reveals, so show every animated element in
// its final state. Crawlers get the same text either way: it is all in the HTML.
const noscriptCss = [
  ".loader{display:none!important}",
  ".letter,.fade-rise{animation-play-state:running!important}",
  ".fade-rise,.reveal,.build-row,.book-row{opacity:1!important;transform:none!important}",
  ".tl-line{transform:none!important}",
  ".tree-kids>li::before,.tree-kids>li::after,.tree-kids::before,.tree-kids::after{transform:none!important}",
].join("");

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${spaceMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full">
        <script dangerouslySetInnerHTML={{ __html: noFlashScript }} />
        {/* Person, Organizations and WebSite, shared by every page. */}
        <JsonLd data={sharedGraph} />
        <noscript>
          <style>{noscriptCss}</style>
        </noscript>
        <Loader />
        <SmoothScroll />
        <Header />
        {children}
        <FloatingIsland />
        <Analytics />
      </body>
    </html>
  );
}
