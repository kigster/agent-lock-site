import type { Metadata, Viewport } from "next";
import { GoogleTagManager } from "@next/third-parties/google";
import { Analytics } from "@vercel/analytics/next";
import { GTM_ID, tagManagerEnabled } from "@/lib/analytics";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { color } from "@/lib/design";
import { HOLD_INTRO } from "@/components/headline";
import { CHOOSE_PAGE, PAGE_STYLES } from "@/components/layout/pages";
import { structuredDataScript } from "@/lib/seo";
import { SITE, siteUrl } from "@/lib/site";
import { barlowCondensed, cairo, overpassMono } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: SITE.title,
  description: SITE.summary,
  applicationName: SITE.name,
  keywords: ["agent-lock", "alock", "advisory locks", "coding agents", "Ruby gem", "OpenLanes", "Redis", "sub-agents"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    title: SITE.title,
    description: SITE.summary,
    siteName: SITE.name,
    locale: "en_US",
    url: "/",
  },
  twitter: { card: "summary_large_image", title: SITE.title, description: SITE.summary },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: color("ground", "dark") },
    { media: "(prefers-color-scheme: light)", color: color("ground", "light") },
  ],
};

// Runs before first paint, so a saved theme never flashes the other one. The
// site opens dark, whatever the system asks for, until the reader picks light.
const APPLY_SAVED_THEME = `(function(){var t="dark";try{var s=localStorage.getItem("theme");if(s==="light"||s==="dark")t=s}catch(e){}document.documentElement.dataset.theme=t})()`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      // The stylesheet scrolls smoothly; this tells Next.js to switch that off
      // for its own route changes, so a navigation jumps instead of gliding.
      data-scroll-behavior="smooth"
      className={`${barlowCondensed.variable} ${cairo.variable} ${overpassMono.variable}`}
      suppressHydrationWarning
    >
      {/* Browser extensions write their own attributes onto <body> before React
          loads (ColorZilla adds cz-shortcut-listen), which React then reports
          as a hydration mismatch. This quiets attributes on <body> only. */}
      <body suppressHydrationWarning>
        {/* First in <body>, not in <head>: anything else that injects a script
            into <head> (a test runner, a browser extension) would be taken for
            this one during hydration. It still runs before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: APPLY_SAVED_THEME }} />
        {/* What search engines read about the site and the gem, beyond its tags. */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredDataScript(siteUrl()) }} />
        {/* One section at a time, chosen by the hash before first paint. */}
        <style dangerouslySetInnerHTML={{ __html: PAGE_STYLES }} />
        <script dangerouslySetInnerHTML={{ __html: CHOOSE_PAGE }} />
        {/* On the hero page, the copy waits for the headline's first check mark. */}
        <script dangerouslySetInnerHTML={{ __html: HOLD_INTRO }} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-brand focus:px-4 focus:py-2 focus:text-on-brand"
        >
          Skip to content
        </a>
        {children}
        <Analytics />
        <SpeedInsights />
        {tagManagerEnabled() ? <GoogleTagManager gtmId={GTM_ID} /> : null}
      </body>
    </html>
  );
}
