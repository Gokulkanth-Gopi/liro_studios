import { StaticImageData } from "next/image";

import contentMatte from "../../public/assets/img/services/gen_matte_content.png";
import contentStudio from "../../public/assets/img/services/ContentProduction.webp";
import webMatte from "../../public/assets/img/services/gen_matte_web.png";
import webDesk from "../../public/assets/img/services/Webdesign.webp";
import socialGlow from "../../public/assets/img/services/gen_social.png";
import socialFeeds from "../../public/assets/img/services/image copy.png";
import contentGlow from "../../public/assets/img/services/gen_content.png";
import servicesFlow from "../../public/assets/img/services/image.png";
import digitalGlow from "../../public/assets/img/services/gen_digital.png";
import digitalMatte from "../../public/assets/img/services/gen_matte_digital.png";
import processIso from "../../public/assets/img/services/service-process.webp";
import webGen from "../../public/assets/img/services/gen_web.png";
import webUi from "../../public/assets/img/project-img/pro.webp";
import digitalExcellence from "../../public/assets/img/services/ban.png";
import funnelImg from "../../public/assets/img/services/digitalmarketing.webp";
import insightsImg from "../../public/assets/img/services/SocialMediaMarketing.webp";

export type ServicePageSlug =
    | "content-production"
    | "web-design"
    | "social-media-optimization"
    | "motion-graphics"
    | "ad-marketing"
    | "photography-videography"
    | "business-analytics";

export type ServicePageLayout = "editorial" | "browser" | "feed" | "spotlight" | "arc" | "gallery" | "dashboard";

export interface ServicePageData {
    slug: ServicePageSlug;
    /** Which page design this service uses */
    layout: ServicePageLayout;
    /** Large faint word used decoratively in some layouts */
    bgWord: string;
    tagline: string;
    path: string;
    name: string;
    metaTitle: string;
    metaDescription: string;
    overview: {
        subtitle: string;
        title: string;
        ctaLabel: string;
        intro: string;
        highlights: { label: string; value: string }[];
    };
    banner: { image: StaticImageData; alt: string };
    processIntro: { text: string; image: StaticImageData; imageAlt: string };
    offerings: { title: string; text: string }[];
    /** Optional image per offering, revealed on hover (same order as offerings) */
    offeringImages?: { image: StaticImageData; alt: string }[];
    process: { title: string; text: string }[];
}

const servicePages: ServicePageData[] = [
    {
        slug: "content-production",
        layout: "editorial",
        bgWord: "CONTENT",
        tagline: "Compelling videos, copy and visuals produced in-house to grow your audience and organic traffic.",
        path: "/ContentProductionService",
        name: "Content Production",
        metaTitle: "Content Production Services - Liro Studios",
        metaDescription:
            "Captivate your audience with high-quality, SEO-optimized content from Liro Studios. Video production, copywriting, motion graphics and visual assets that drive organic growth.",
        overview: {
            subtitle: "Stories That Sell",
            title: "Content That Connects & Converts",
            ctaLabel: "Plan Your Content",
            intro:
                "Great brands are built on great stories. Our in-house team of writers, designers and filmmakers produces content engineered for attention — every video, blog and graphic is crafted to rank, resonate and move your audience to act.",
            highlights: [
                { label: "Formats", value: "Video, Copy & Visuals" },
                { label: "Approach", value: "SEO-First Storytelling" },
                { label: "Turnaround", value: "Always-On Production" },
                { label: "Outcome", value: "Organic Growth" },
            ],
        },
        banner: { image: contentMatte, alt: "Content production creative illustration" },
        processIntro: {
            text:
                "Scripting, shooting, editing, writing and design happen in one coordinated pipeline. That means a consistent brand voice, faster delivery and content that is already optimized for each platform it lands on.",
            image: contentStudio,
            imageAlt: "Content creation workflow visual",
        },
        offerings: [
            { title: "Video Production", text: "Brand films, reels, product demos and explainers shot and edited for every screen." },
            { title: "SEO Copywriting", text: "Blogs, landing pages and long-form articles that rank and convert." },
            { title: "Social Content", text: "Platform-native posts, carousels and stories designed for engagement." },
            { title: "Graphic Design", text: "Infographics, banners and visual assets aligned with your brand system." },
            { title: "Content Strategy", text: "Editorial calendars and topic clusters mapped to your growth goals." },
            { title: "Repurposing", text: "One hero asset turned into dozens of channel-ready pieces." },
        ],
        process: [
            { title: "Discover", text: "Audience research, keyword mapping and competitor content audits." },
            { title: "Plan", text: "A content calendar with formats, channels and success metrics." },
            { title: "Produce", text: "Our studio scripts, shoots, writes and designs every asset." },
            { title: "Distribute & Optimize", text: "Publish, measure performance and refine what works." },
        ],
    },
    {
        slug: "web-design",
        layout: "browser",
        bgWord: "WEB",
        tagline: "Fast, accessible, conversion-focused websites designed and built to turn visitors into customers.",
        path: "/WebDesignService",
        name: "Web Design",
        metaTitle: "Web Design & Development Services - Liro Studios",
        metaDescription:
            "Convert visitors into customers with high-performance web design from Liro Studios. Responsive, accessible, user-centric websites and e-commerce experiences.",
        overview: {
            subtitle: "Digital Experiences",
            title: "Websites Built to Perform",
            ctaLabel: "Start Your Website",
            intro:
                "Your website is your hardest-working salesperson. We design and build fast, beautiful and accessible websites that guide visitors from first impression to final conversion — on every device.",
            highlights: [
                { label: "Design", value: "User-Centric UI/UX" },
                { label: "Build", value: "Fast & Responsive" },
                { label: "Standard", value: "Accessible by Default" },
                { label: "Outcome", value: "Higher Conversions" },
            ],
        },
        banner: { image: webMatte, alt: "Web design interface illustration" },
        processIntro: {
            text:
                "Designers and developers work side by side, so what you approve is exactly what ships. Modern frameworks, performance budgets and SEO foundations are built in from day one.",
            image: webDesk,
            imageAlt: "Website wireframes and layouts",
        },
        offerings: [
            { title: "UI/UX Design", text: "Wireframes, prototypes and interfaces grounded in user research." },
            { title: "Responsive Development", text: "Pixel-perfect builds that adapt flawlessly to any screen." },
            { title: "E-commerce Solutions", text: "Storefronts with smooth checkout flows that maximize sales." },
            { title: "Web Accessibility", text: "WCAG-aligned experiences usable by everyone." },
            { title: "Landing Pages", text: "Campaign pages focused on a single, measurable conversion." },
            { title: "Care & Maintenance", text: "Updates, monitoring and improvements after launch." },
        ],
        offeringImages: [
            { image: webUi, alt: "Luv Petz app and website UI designed by Liro Studios" },
            { image: webDesk, alt: "Responsive website on desktop, tablet and phone" },
            { image: socialFeeds, alt: "Product pages shown on mobile storefronts" },
            { image: webGen, alt: "Accessible web interface components" },
            { image: webMatte, alt: "Landing page layouts" },
            { image: digitalExcellence, alt: "Live client websites and app screens" },
        ],
        process: [
            { title: "Research", text: "Goals, audience and competitor analysis to shape the brief." },
            { title: "Design", text: "Wireframes and high-fidelity designs, reviewed with you." },
            { title: "Develop", text: "Clean, fast, SEO-ready code tested across devices." },
            { title: "Launch & Grow", text: "Go live, track behaviour and keep optimizing." },
        ],
    },
    {
        slug: "social-media-optimization",
        layout: "feed",
        bgWord: "SOCIAL",
        tagline: "Optimized profiles, smarter posting and platform-native content that multiply your organic reach.",
        path: "/SocialMediaOptimizationService",
        name: "Social Media Optimization",
        metaTitle: "Social Media Optimization Services - Liro Studios",
        metaDescription:
            "Maximize reach and engagement with Liro Studios' social media optimization. Profile optimization, content tuning, hashtag strategy and analytics across every platform.",
        overview: {
            subtitle: "Organic Reach",
            title: "Make Every Profile Work Harder",
            ctaLabel: "Audit My Socials",
            intro:
                "Great content can still go unseen. We optimize your profiles, posting cadence and content formats so the algorithms work for you — growing reach, engagement and followers without relying on paid spend.",
            highlights: [
                { label: "Focus", value: "Profile & Content Tuning" },
                { label: "Method", value: "Algorithm-Aware Strategy" },
                { label: "Platforms", value: "Every Major Channel" },
                { label: "Outcome", value: "Organic Visibility" },
            ],
        },
        banner: { image: socialGlow, alt: "Social media optimization illustration" },
        processIntro: {
            text:
                "We study what performs on each platform — formats, hooks, hashtags and timing — and turn those insights into a repeatable playbook that compounds your organic growth month after month.",
            image: socialFeeds,
            imageAlt: "Social engagement analytics visual",
        },
        offerings: [
            { title: "Profile Optimization", text: "Bios, highlights, links and visuals tuned to convert visitors into followers." },
            { title: "Hashtag & Keyword Strategy", text: "Discoverability research so the right people find you." },
            { title: "Posting Schedule", text: "Cadence and timing based on when your audience is active." },
            { title: "Content Format Testing", text: "Reels, carousels and stories tested to find what lands." },
            { title: "Engagement Playbooks", text: "Community prompts and reply strategies that spark conversation." },
            { title: "Performance Reporting", text: "Clear monthly insights on reach, engagement and growth." },
        ],
        process: [
            { title: "Audit", text: "A full review of your profiles, content and competitors." },
            { title: "Optimize", text: "Fix profiles, refine visual identity and set the strategy." },
            { title: "Test", text: "Experiment with formats, hooks and timing." },
            { title: "Scale", text: "Double down on winners and report on growth." },
        ],
    },
    {
        slug: "motion-graphics",
        layout: "spotlight",
        bgWord: "MOTION",
        tagline: "Explainers, logo reveals and animated content that make your brand impossible to scroll past.",
        path: "/MotionGraphicsService",
        name: "Motion Graphics",
        metaTitle: "Motion Graphics & Animation Services - Liro Studios",
        metaDescription:
            "Bring your brand to life with motion graphics from Liro Studios. Explainer videos, logo animations, social motion content and product visuals that captivate.",
        overview: {
            subtitle: "Brands in Motion",
            title: "Animation That Captures Attention",
            ctaLabel: "Animate My Brand",
            intro:
                "Motion stops the scroll. We turn complex ideas into crisp, memorable animations — from logo reveals to full explainer videos — that make your brand impossible to ignore.",
            highlights: [
                { label: "Style", value: "2D, 3D & Kinetic Type" },
                { label: "Use", value: "Ads, Social & Web" },
                { label: "Strength", value: "Clarity Through Motion" },
                { label: "Outcome", value: "Memorable Brands" },
            ],
        },
        banner: { image: contentGlow, alt: "Motion graphics illustration" },
        processIntro: {
            text:
                "Scriptwriters, illustrators and animators collaborate from storyboard to final render, keeping every frame on-brand and optimized for the channel it will play on.",
            image: servicesFlow,
            imageAlt: "Motion design studio visual",
        },
        offerings: [
            { title: "Explainer Videos", text: "Short animated stories that make your offer instantly clear." },
            { title: "Logo Animation", text: "Signature reveals that bring your identity to life." },
            { title: "Social Motion Content", text: "Scroll-stopping animated posts, reels and stories." },
            { title: "Product Visuals", text: "3D and 2D product animations that showcase features." },
            { title: "Ad Creatives", text: "Animated ads built for performance on every platform." },
            { title: "UI & Web Animation", text: "Micro-interactions and Lottie assets for websites and apps." },
        ],
        process: [
            { title: "Concept", text: "Define the message, audience and visual direction." },
            { title: "Storyboard", text: "Script and frame-by-frame plan for your approval." },
            { title: "Animate", text: "Illustration, animation, sound design and voice-over." },
            { title: "Deliver", text: "Final files exported for every channel and format." },
        ],
    },
    {
        slug: "ad-marketing",
        layout: "arc",
        bgWord: "ADS",
        tagline: "Precision-targeted campaigns across search and social, tested weekly to maximize your return on ad spend.",
        path: "/AdMarketingService",
        name: "Ad Marketing",
        metaTitle: "Ad Marketing & Paid Advertising Services - Liro Studios",
        metaDescription:
            "Reach your ideal customers with precision-targeted ad campaigns from Liro Studios. Google Ads, Meta Ads, retargeting and creative testing that maximize ad spend.",
        overview: {
            subtitle: "Paid Growth",
            title: "Every Click Working Toward Results",
            ctaLabel: "Plan My Campaign",
            intro:
                "We build paid campaigns that find the right people at the right moment. Sharp targeting, compelling creative and relentless optimization turn ad spend into measurable revenue.",
            highlights: [
                { label: "Channels", value: "Search, Social & Display" },
                { label: "Targeting", value: "Precision Audiences" },
                { label: "Method", value: "Continuous Testing" },
                { label: "Outcome", value: "Maximum ROAS" },
            ],
        },
        banner: { image: digitalGlow, alt: "Paid advertising campaign illustration" },
        processIntro: {
            text:
                "We pair thumb-stopping ad creative with granular audience data, then test headlines, visuals and offers every week so your campaigns keep getting cheaper and more effective.",
            image: digitalMatte,
            imageAlt: "Digital ad creative testing visual",
        },
        offerings: [
            { title: "Google Ads", text: "Search, Shopping and Performance Max campaigns that capture intent." },
            { title: "Meta Ads", text: "Facebook and Instagram campaigns built for reach and conversions." },
            { title: "Retargeting", text: "Bring back visitors who showed interest but didn't convert." },
            { title: "Ad Creative", text: "Static, video and carousel ads designed to perform." },
            { title: "Conversion Tracking", text: "Pixel, analytics and attribution set up correctly." },
            { title: "Budget Optimization", text: "Spend shifted toward the campaigns delivering the best ROAS." },
        ],
        process: [
            { title: "Audit", text: "Review accounts, tracking, audiences and past performance." },
            { title: "Strategize", text: "Channel mix, budgets, audiences and creative plan." },
            { title: "Launch", text: "Campaigns live with clean tracking and clear KPIs." },
            { title: "Optimize", text: "Weekly testing and reporting to grow returns." },
        ],
    },
    {
        slug: "photography-videography",
        layout: "gallery",
        bgWord: "FRAMES",
        tagline: "Product shoots, brand films and event coverage that give your brand authentic, premium visuals.",
        path: "/PhotographyVideographyService",
        name: "Photography & Videography",
        metaTitle: "Photography & Videography Services - Liro Studios",
        metaDescription:
            "Showcase your brand with professional photography and videography from Liro Studios. Product shoots, brand films, corporate headshots and event coverage.",
        overview: {
            subtitle: "Visual Storytelling",
            title: "Imagery That Defines Your Brand",
            ctaLabel: "Book a Shoot",
            intro:
                "People connect with what they can see. Our photographers and filmmakers capture your products, people and spaces with a cinematic eye — giving your brand visuals it can be proud of everywhere it appears.",
            highlights: [
                { label: "Coverage", value: "Photo & Film" },
                { label: "Settings", value: "Studio & On-Location" },
                { label: "Quality", value: "Cinematic Production" },
                { label: "Outcome", value: "Authentic Brand Visuals" },
            ],
        },
        banner: { image: contentStudio, alt: "Professional photo and video studio" },
        processIntro: {
            text:
                "Every shoot starts with a creative brief, shot list and mood board. On the day, our crew handles lighting, direction and styling, and post-production delivers polished, ready-to-use assets.",
            image: contentMatte,
            imageAlt: "Studio lighting and camera setup",
        },
        offerings: [
            { title: "Product Photography", text: "Clean, detailed shots for e-commerce, catalogues and ads." },
            { title: "Brand Films", text: "Cinematic stories that capture your mission and culture." },
            { title: "Corporate Headshots", text: "Professional portraits for teams and leadership." },
            { title: "Event Coverage", text: "Photo and video coverage of launches, conferences and celebrations." },
            { title: "Social Video", text: "Vertical, fast-paced clips made for reels and shorts." },
            { title: "Post-Production", text: "Colour grading, retouching, editing and sound." },
        ],
        process: [
            { title: "Brief", text: "Goals, audience, style references and deliverables." },
            { title: "Pre-Production", text: "Shot list, locations, talent and scheduling." },
            { title: "Shoot", text: "Our crew captures every moment on set or on location." },
            { title: "Post-Production", text: "Editing, grading and delivery in every format you need." },
        ],
    },
    {
        slug: "business-analytics",
        layout: "dashboard",
        bgWord: "DATA",
        tagline: "Unified dashboards, attribution and customer insights that turn your data into confident decisions.",
        path: "/BusinessAnalyticsService",
        name: "Business Analytics",
        metaTitle: "Business Analytics Services - Liro Studios",
        metaDescription:
            "Unlock the power of your data with Liro Studios' business analytics. Dashboards, marketing attribution, customer insights and reporting that guide smarter decisions.",
        overview: {
            subtitle: "Data Intelligence",
            title: "Decisions Backed by Data",
            ctaLabel: "Talk to an Analyst",
            intro:
                "Your business generates data every day — but insight is what drives growth. We connect your sources, build clear dashboards and surface the trends that tell you exactly where to invest next.",
            highlights: [
                { label: "Visibility", value: "Unified Dashboards" },
                { label: "Insight", value: "Customer Behaviour" },
                { label: "Clarity", value: "Marketing Attribution" },
                { label: "Outcome", value: "Smarter Growth" },
            ],
        },
        banner: { image: processIso, alt: "Business analytics process illustration" },
        processIntro: {
            text:
                "We define the KPIs that matter, set up accurate tracking and build dashboards your whole team can read — then translate the findings into practical recommendations.",
            image: digitalMatte,
            imageAlt: "Analytics workflow visual",
        },
        offerings: [
            { title: "Analytics Setup", text: "GA4, tag management and event tracking configured correctly." },
            { title: "Custom Dashboards", text: "Live, easy-to-read dashboards for every team." },
            { title: "Marketing Attribution", text: "Understand which channels truly drive revenue." },
            { title: "Customer Insights", text: "Segments, journeys and behaviour patterns uncovered." },
            { title: "Sales & Funnel Analysis", text: "Find where prospects drop off and how to fix it." },
            { title: "Monthly Reporting", text: "Clear reports with insights and next steps." },
        ],
        offeringImages: [
            { image: digitalMatte, alt: "Tracking and data connections" },
            { image: digitalGlow, alt: "Live marketing dashboard" },
            { image: servicesFlow, alt: "Channels that drive revenue" },
            { image: insightsImg, alt: "Customer segments and behaviour" },
            { image: funnelImg, alt: "Sales funnel from first visit to purchase" },
            { image: processIso, alt: "Monthly insight report" },
        ],
        process: [
            { title: "Assess", text: "Review data sources, tracking quality and business goals." },
            { title: "Connect", text: "Integrate and clean data into one reliable view." },
            { title: "Visualize", text: "Build dashboards around the KPIs that matter." },
            { title: "Advise", text: "Turn insights into prioritized, actionable recommendations." },
        ],
    },
];

export const getServicePage = (slug: ServicePageSlug): ServicePageData => {
    const page = servicePages.find((p) => p.slug === slug);
    if (!page) throw new Error(`Unknown service page: ${slug}`);
    return page;
};

export default servicePages;
