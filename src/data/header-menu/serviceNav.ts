/** Every service page, used by the
 *  "Explore more services" section at the bottom of each service page. */
const serviceNav: { title: string; link: string; blurb?: string }[] = [
  { title: "All Services", link: "/service" },
  { title: "Digital Marketing", link: "/DigitalMarketingService", blurb: "SEO, paid ads and campaigns that grow revenue." },
  { title: "Branding", link: "/BrandingService", blurb: "Logos and identity systems people remember." },
  { title: "Social Media Marketing", link: "/SocialMediaMarketingService", blurb: "Strategy, content and community on every platform." },
  { title: "Content Production", link: "/ContentProductionService", blurb: "Videos, copy and visuals made in-house." },
  { title: "Web Design", link: "/WebDesignService", blurb: "Fast, accessible websites built to convert." },
  { title: "Social Media Optimization", link: "/SocialMediaOptimizationService", blurb: "Profiles and posting tuned for organic reach." },
  { title: "Motion Graphics", link: "/MotionGraphicsService", blurb: "Explainers, logo reveals and animated ads." },
  { title: "Ad Marketing", link: "/AdMarketingService", blurb: "Performance ads on Meta, Google and more." },
  { title: "Photography & Videography", link: "/PhotographyVideographyService", blurb: "Product shoots, brand films and reels." },
  { title: "Business Analytics", link: "/BusinessAnalyticsService", blurb: "Dashboards and insights that guide decisions." },
];

export default serviceNav;
