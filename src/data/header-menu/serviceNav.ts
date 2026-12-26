/** Every service page, used by the
 *  "Explore more services" section at the bottom of each service page. */
const serviceNav: { title: string; link: string; blurb?: string }[] = [
  { title: "All Services", link: "/services" },
  { title: "Digital Marketing", link: "/services/digital-marketing", blurb: "SEO, paid ads and campaigns that grow revenue." },
  { title: "Branding", link: "/services/branding", blurb: "Logos and identity systems people remember." },
  { title: "Social Media Marketing", link: "/services/social-media-marketing", blurb: "Strategy, content and community on every platform." },
  { title: "Content Production", link: "/services/content-production", blurb: "Videos, copy and visuals made in-house." },
  { title: "Web Design", link: "/services/web-design", blurb: "Fast, accessible websites built to convert." },
  { title: "Social Media Optimization", link: "/services/social-media-optimization", blurb: "Profiles and posting tuned for organic reach." },
  { title: "Motion Graphics", link: "/services/motion-graphics", blurb: "Explainers, logo reveals and animated ads." },
  { title: "Ad Marketing", link: "/services/ad-marketing", blurb: "Performance ads on Meta, Google and more." },
  { title: "Photography & Videography", link: "/services/photography-videography", blurb: "Product shoots, brand films and reels." },
  { title: "Business Analytics", link: "/services/business-analytics", blurb: "Dashboards and insights that guide decisions." },
];

export default serviceNav;
