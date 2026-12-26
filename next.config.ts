import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

/* ---------- Old addresses → new ones (permanent, one hop) ---------- */
const moved: Record<string, string> = {
  "/service": "/services",
  "/DigitalMarketingService": "/services/digital-marketing",
  "/BrandingService": "/services/branding",
  "/SocialMediaMarketingService": "/services/social-media-marketing",
  "/SocialMediaMarketing": "/services/social-media-marketing",
  "/ContentProductionService": "/services/content-production",
  "/WebDesignService": "/services/web-design",
  "/SocialMediaOptimizationService": "/services/social-media-optimization",
  "/MotionGraphicsService": "/services/motion-graphics",
  "/AdMarketingService": "/services/ad-marketing",
  "/PhotographyVideographyService": "/services/photography-videography",
  "/BusinessAnalyticsService": "/services/business-analytics",
  "/faq-light": "/faq",
  "/under-construction": "/services",
  // Template addresses that used to be reachable by accident.
  // Matching ignores upper/lower case, so ":rest+" (at least one more part) is
  // needed to keep these from catching the real pages.
  "/services/service-main/:rest*": "/services",
  "/services/Branding/:rest+": "/services/branding",
  "/services/DigitalMarketing/:rest*": "/services/digital-marketing",
  "/services/SocialMediaMarketing/:rest*": "/services/social-media-marketing",
  "/faq/:rest+": "/faq",
};

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://lirostudios.com").replace(/\/$/, "");
const WWW = [{ type: "host" as const, value: `www.${new URL(SITE).hostname.replace(/^www\./, "")}` }];
const hasWww = new URL(SITE).hostname.startsWith("www.");

/* ---------- Security headers ---------- */
const analyticsOn = Boolean(
  process.env.NEXT_PUBLIC_GTM_ID || process.env.NEXT_PUBLIC_GA4_ID || process.env.NEXT_PUBLIC_CLARITY_ID,
);
const analyticsHosts = analyticsOn
  ? " https://*.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://*.clarity.ms https://c.bing.com"
  : "";

/** Every outside address the site is allowed to talk to. Add new services here. */
const contentSecurityPolicy = [
  "default-src 'self'",
  // Next.js puts its page data in inline scripts, so 'unsafe-inline' is needed for static pages
  `script-src 'self' 'unsafe-inline'${analyticsHosts}`,
  "style-src 'self' 'unsafe-inline'",
  // Map tiles: OpenFreeMap (streets) and NASA GIBS (satellite)
  `img-src 'self' data: blob: https://tiles.openfreemap.org https://gibs.earthdata.nasa.gov${analyticsHosts}`,
  "font-src 'self' data:",
  "media-src 'self'",
  `connect-src 'self' data: blob: https://tiles.openfreemap.org https://gibs.earthdata.nasa.gov${analyticsHosts}`,
  "worker-src 'self' blob:",
  "frame-src https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' mailto:",
  "frame-ancestors 'self'",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  // Browsers only obey this over HTTPS
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
];

const nextConfig: NextConfig = {
  productionBrowserSourceMaps: false,
  poweredByHeader: false,
  compress: true,

  images: {
    qualities: [75, 80],
    // First match wins: AVIF where the browser supports it, then WebP
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 31536000,
  },

  compiler: {
    removeConsole: isProd ? { exclude: ["error", "warn"] } : false,
  },

  experimental: {
    optimizePackageImports: ["@gsap/react", "gsap", "swiper"],
  },

  async redirects() {
    const rules = Object.entries(moved);
    return [
      // www → main address. Old pages go straight to their new address, without a stop in between.
      ...(hasWww
        ? []
        : [
            ...rules.map(([source, to]) => ({ source, has: WWW, destination: `${SITE}${to}`, permanent: true })),
            { source: "/:path*", has: WWW, destination: `${SITE}/:path*`, permanent: true },
          ]),
      ...rules.map(([source, destination]) => ({ source, destination, permanent: true })),
    ];
  },

  async headers() {
    // Only in production: in development, files change without changing name
    // and the dev tools need looser rules.
    if (!isProd) return [];
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        // These names don't change when a file is replaced, so keep them a month, not forever
        source: "/assets/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }],
      },
      {
        source: "/icons/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }],
      },
    ];
  },
};

export default nextConfig;
