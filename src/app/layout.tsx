import type { Metadata } from "next";
import { Archivo, Space_Mono } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import Loader from "@/components/Loader";
import Header from "@/components/Header";
import FloatingIsland from "@/components/FloatingIsland";
import { Analytics } from "@vercel/analytics/next";
import JsonLd from "@/components/JsonLd";
import { absoluteUrl, site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

// Runs before first paint: skip the loader (and reveal the hero immediately)
// when it has already played this session, or when reduced motion is preferred.
// Prevents any flash of the loader on those loads. On the home page the agent
// orbit (AgentOrbit) is the intro instead: the loader is hidden, `orbit-intro`
// marks the load, and the orbit reveals the hero itself.
const noFlashScript = `(function(){try{var d=document.documentElement;var skip=sessionStorage.getItem('oskar_loader')||window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(skip){d.classList.add('hero-revealed','loader-done');}else if(location.pathname==='/'){d.classList.add('loader-done','orbit-intro');}}catch(e){}})();`;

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

// Person + WebSite structured data, generated from the content file.
const personId = absoluteUrl("/#person");
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": personId,
      name: site.name,
      url: site.url,
      jobTitle: site.jobTitle,
      description: site.pages.home.description,
      address: {
        "@type": "PostalAddress",
        addressLocality: site.location.city,
        addressCountry: site.location.countryCode,
      },
      worksFor: site.organizations.map((org) => ({
        "@id": `${org.url}/#organization`,
      })),
      sameAs: [site.links.linkedin, site.links.instagram],
      award: site.about.recognition,
      knowsAbout: site.knowsAbout,
    },
    ...site.organizations.map((org) => ({
      "@type": "Organization",
      "@id": `${org.url}/#organization`,
      name: org.name,
      url: org.url,
      founder: { "@id": personId },
    })),
    {
      "@type": "WebSite",
      "@id": absoluteUrl("/#website"),
      name: site.name,
      url: site.url,
      inLanguage: "en",
      author: { "@id": personId },
      publisher: { "@id": personId },
    },
  ],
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
        <JsonLd data={structuredData} />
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
