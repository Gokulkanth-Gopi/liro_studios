import { Playfair_Display, Inter } from "next/font/google";
import { VideoProvider } from "@/provider/VideoProvider";
import AppProvider from "@/provider/AppProvider";
import Wrapper from "@/layouts/wrapper";
import type { Metadata } from "next";
import "swiper/css/bundle";
import "./globals.scss";
import "./theme-light.generated.css";
import "./theme-light.scss";
import "@/components/service/ServiceDetail/service-layouts.scss";
import "@/components/service/ServiceDetail/service-review.scss";
import ThemeProvider from "@/provider/ThemeProvider";
import { siteConfig } from "@/config/site";
import SkipLink from "@/components/shared/SkipLink/SkipLink";
import RouteScrollReset from "@/components/shared/RouteScrollReset/RouteScrollReset";
import dynamic from "next/dynamic";

// Lazy load GlobalVideoModal
const GlobalVideoModal = dynamic(() => import("@/components/Popup/GlobalVideoModal"));

// Playfair Display font – Primary font for headings
const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair-display",
  display: "swap",
  weight: ["400", "500"],
  style: ["normal", "italic"],
  // Only the Photography page uses it, so don't preload it everywhere
  preload: false,
});

// Inter font
// Inter is a variable font: one file covers every weight
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: "Liro Studios - 360° Digital Marketing & Creative Agency",
  description: siteConfig.description,
  applicationName: siteConfig.name,
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    locale: "en_IN",
    title: "Liro Studios - 360° Digital Marketing & Creative Agency",
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
  },
  icons: {
    icon: [
      { url: "/assets/img/logo/logo-pin.png", type: "image/png" },
    ],
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: siteConfig.name,
  url: siteConfig.url,
  logo: `${siteConfig.url}/assets/img/logo/logo.png`,
  image: `${siteConfig.url}/opengraph-image`,
  description: siteConfig.description,
  email: siteConfig.email,
  telephone: siteConfig.phoneE164,
  address: {
    "@type": "PostalAddress",
    addressLocality: siteConfig.locality,
    addressRegion: siteConfig.region,
    addressCountry: siteConfig.country,
  },
  areaServed: "IN",
  sameAs: siteConfig.sameAs,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`no-js ${playfairDisplay.variable} ${inter.variable}`} suppressHydrationWarning={true}>
      <head>
      </head>
      <body suppressHydrationWarning={true}>
        <script
          type="application/ld+json"
          // Business details for search engines
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <SkipLink />
        <RouteScrollReset />
        <ThemeProvider>
          <AppProvider>
            <Wrapper>
              <VideoProvider>
                  {children}
              </VideoProvider>
              <GlobalVideoModal />
            </Wrapper>
          </AppProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
