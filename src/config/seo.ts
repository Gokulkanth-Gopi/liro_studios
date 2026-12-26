/**
 * Search and link-preview text for every public page, in one place.
 * Titles stay under about 60 characters and descriptions under about 158, so
 * Google shows them whole. Page files call pageMetadata('/path').
 */
import type { Metadata } from 'next';
import { ogImage, siteConfig } from './site';

export type PageSeo = {
    /** Short page name, used in breadcrumbs and structured data. */
    name: string;
    title: string;
    description: string;
};

export const pageSeo = {
    '/': {
        name: 'Home',
        title: 'Digital Marketing & Creative Agency in Salem | Liro Studios',
        description:
            'Liro Studios is a digital marketing and creative agency in Salem, Tamil Nadu. Branding, social media, content, web design, ads and photography from one team.',
    },
    '/services': {
        name: 'Services',
        title: 'Marketing, Branding & Web Design Services | Liro Studios',
        description:
            'All ten Liro Studios services in one place: digital marketing, branding, social media, content, web design, motion graphics, ads, photography and analytics.',
    },
    '/services/digital-marketing': {
        name: 'Digital Marketing',
        title: 'Digital Marketing, SEO & Ads in Salem | Liro Studios',
        description:
            'SEO, Google and Meta ads, landing pages and email planned together by Liro Studios in Salem. See how it works and estimate your ad budget with our calculator.',
    },
    '/services/branding': {
        name: 'Branding',
        title: 'Branding & Logo Design in Salem | Liro Studios',
        description:
            'Brand strategy, logo design, typography, colour and brand guidelines from Liro Studios in Salem, Tamil Nadu. See real identity work made for our clients.',
    },
    '/services/social-media-marketing': {
        name: 'Social Media Marketing',
        title: 'Social Media Marketing Agency in Salem | Liro Studios',
        description:
            'Content strategy, posts, community management, influencer and paid social for Instagram, Facebook, LinkedIn, YouTube and WhatsApp, by Liro Studios in Salem.',
    },
    '/services/content-production': {
        name: 'Content Production',
        title: 'Content Production & Video Services | Liro Studios',
        description:
            'Video, copywriting, social posts and graphic design produced in-house by Liro Studios. One team plans, shoots, writes and designs content for every channel.',
    },
    '/services/web-design': {
        name: 'Web Design',
        title: 'Web Design & Development in Salem | Liro Studios',
        description:
            'Responsive, accessible and SEO-ready websites, landing pages and online stores, designed and built by Liro Studios in Salem, Tamil Nadu. Start your project.',
    },
    '/services/social-media-optimization': {
        name: 'Social Media Optimization',
        title: 'Social Media Optimization Services | Liro Studios',
        description:
            'Get found without paying for reach. Liro Studios tunes your profiles, keywords, posting times and content formats, then reports the results every month.',
    },
    '/services/motion-graphics': {
        name: 'Motion Graphics',
        title: 'Motion Graphics & Logo Animation | Liro Studios',
        description:
            'Explainer videos, logo animation, animated posts, product visuals and ad creatives in 2D and 3D, storyboarded and animated by the Liro Studios team.',
    },
    '/services/ad-marketing': {
        name: 'Ad Marketing',
        title: 'Google Ads & Meta Ads Management | Liro Studios',
        description:
            'Google Ads, Facebook and Instagram campaigns, retargeting and conversion tracking by Liro Studios. Tested every week, with clear reports on what you spend.',
    },
    '/services/photography-videography': {
        name: 'Photography & Videography',
        title: 'Photography & Videography in Salem | Liro Studios',
        description:
            'Product photography, brand films, corporate headshots, event coverage and reels by Liro Studios in Salem, with editing and colour grading included.',
    },
    '/services/business-analytics': {
        name: 'Business Analytics',
        title: 'Business Analytics & GA4 Dashboards | Liro Studios',
        description:
            'GA4 setup, event tracking, custom dashboards and marketing attribution by Liro Studios, so you can see which channels bring in customers and act on it.',
    },
    '/contact': {
        name: 'Contact',
        title: 'Contact Liro Studios | Digital Agency in Salem, Tamil Nadu',
        description:
            'Talk to Liro Studios about branding, marketing, content or a new website. Call +91 87787 96477, message us on WhatsApp or email contact@lirostudios.com.',
    },
    '/faq': {
        name: 'FAQ',
        title: 'FAQ: Timelines, Process & Getting Started | Liro Studios',
        description:
            'How long projects take, how we work, how to get started and where we are based: clear answers to the questions people ask Liro Studios most often.',
    },
    '/privacy-policy': {
        name: 'Privacy Policy',
        title: 'Privacy Policy | Liro Studios',
        description:
            'How Liro Studios collects, uses and protects your information when you use this website or contact us, and the choices and rights you have.',
    },
    '/terms-and-conditions': {
        name: 'Terms & Conditions',
        title: 'Terms & Conditions | Liro Studios',
        description:
            'The terms for using the Liro Studios website and working with us: proposals, fees, ownership of work, responsibilities and how to contact us.',
    },
} satisfies Record<string, PageSeo>;

export type PagePath = keyof typeof pageSeo;

export const absoluteUrl = (path: string) => `${siteConfig.url}${path === '/' ? '' : path}`;

export const pageMetadata = (path: PagePath): Metadata => {
    const { title, description } = pageSeo[path];
    return {
        title,
        description,
        alternates: { canonical: path },
        openGraph: {
            type: 'website',
            siteName: siteConfig.name,
            locale: 'en_IN',
            url: path,
            title,
            description,
            images: [ogImage],
        },
        twitter: { card: 'summary_large_image', title, description, images: [ogImage] },
    };
};
