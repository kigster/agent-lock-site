import type { Metadata, Viewport } from "next";
import { GoogleTagManager } from "@next/third-parties/google";
import { Analytics } from "@vercel/analytics/next";
import { GTM_ID, tagManagerEnabled } from "@/lib/analytics";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { color } from "@/lib/design";
import { SITE, siteUrl } from "@/lib/site";
import { barlowCondensed, cairo, overpassMono } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: SITE.title,
  description: SITE.description,
  applicationName: SITE.name,
  keywords: ["agent-lock", "alock", "advisory locks", "coding agents", "Ruby gem", "OpenLanes", "Redis", "sub-agents"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    title: SITE.title,
    description: SITE.description,
    siteName: SITE.name,
    url: "/",
  },
  twitter: { card: "summary_large_image", title: SITE.title, description: SITE.description },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: color("ground", "dark") },
    { media: "(prefers-color-scheme: light)", color: color("ground", "light") },
  ],
};

// Runs before first paint, so a saved theme never flashes the other one.
const APPLY_SAVED_THEME = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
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
