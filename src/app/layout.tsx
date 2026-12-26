import localFont from "next/font/local";
import { VideoProvider } from "@/provider/VideoProvider";
import AppProvider from "@/provider/AppProvider";
import Wrapper from "@/layouts/wrapper";
import type { Metadata, Viewport } from "next";
import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/pagination";
import "./globals.scss";
import "./theme-light.generated.css";
import "./theme-light.scss";
import "@/components/service/ServiceDetail/service-layouts.scss";
import "@/components/service/ServiceDetail/service-review.scss";
import ThemeProvider from "@/provider/ThemeProvider";
import { siteConfig } from "@/config/site";
import { pageSeo } from "@/config/seo";
import JsonLd from "@/components/seo/JsonLd";
import { siteGraph } from "@/components/seo/structuredData";
import Analytics from "@/components/analytics/Analytics";
import Preloader from "@/components/shared/Preloader/Preloader";
import SkipLink from "@/components/shared/SkipLink/SkipLink";
import dynamic from "next/dynamic";

// Lazy load GlobalVideoModal
const GlobalVideoModal = dynamic(() => import("@/components/Popup/GlobalVideoModal"));

// Font files are kept in the project (both under the SIL Open Font License), so
// builds and visitors never depend on Google's font servers.
// Only the Photography page uses Playfair Display, so it isn't preloaded.
const playfairDisplay = localFont({
  src: [
    { path: "./fonts/playfair-display-latin.woff2", style: "normal", weight: "400 500" },
    { path: "./fonts/playfair-display-latin-italic.woff2", style: "italic", weight: "400 500" },
  ],
  variable: "--font-playfair-display",
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
});

// Inter is a variable font: one file covers every weight
const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
  adjustFontFallback: "Arial",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: pageSeo["/"].title,
  description: pageSeo["/"].description,
  applicationName: siteConfig.name,
  manifest: "/manifest.json",
  formatDetection: { telephone: false, email: false, address: false },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  // Paste the codes from Google Search Console and Bing Webmaster Tools into
  // the hosting environment (see .env.example)
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    ...(process.env.BING_SITE_VERIFICATION && { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } }),
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fcfcfd" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0f11" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN" className={`no-js ${playfairDisplay.variable} ${inter.variable}`} suppressHydrationWarning={true}>
      <body suppressHydrationWarning={true}>
        <JsonLd data={siteGraph} />
        <SkipLink />
        <ThemeProvider>
          <Preloader />
          <AppProvider>
            <Wrapper>
              <VideoProvider>
                  {children}
              </VideoProvider>
              <GlobalVideoModal />
            </Wrapper>
            <Analytics />
          </AppProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
