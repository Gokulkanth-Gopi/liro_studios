import type { MetadataRoute } from 'next';
import { absoluteUrl, pageSeo, type PagePath } from '@/config/seo';
import { siteConfig } from '@/config/site';

/** When the content last really changed. Update a page's date when you edit it. */
const UPDATED = '2026-12-26';
const LEGAL_UPDATED = '2026-12-02';

const img = (...files: string[]) => files.map((f) => `${siteConfig.url}/assets/img/${f}`);

/** Our own work and photos, so they can show up in Google Images. */
const images: Partial<Record<PagePath, string[]>> = {
    '/': img(
        'client-projects/hastham-naturals.webp', 'client-projects/event-stories.webp', 'client-projects/sd-decors.webp',
        'client-projects/vedhus-organic.webp', 'client-projects/ragaa.webp', 'client-projects/shireen-glitz.webp',
    ),
    '/services/branding': img('client-projects/vedhus-brand-kit.webp', 'client-projects/youth-republic-party.webp'),
    '/services/social-media-marketing': img('social-media/content-strategy.webp', 'social-media/content-creation.webp', 'social-media/social-campaigns.webp'),
    '/services/content-production': img('content-production/video.webp', 'content-production/product.webp', 'content-production/strategy.webp'),
    '/services/web-design': img('web-design/home.webp', 'web-design/digital.webp'),
    '/services/photography-videography': img('photography/weaver.webp', 'photography/film.webp', 'photography/product.webp', 'photography/portrait.webp'),
};

const isLegal = (path: string) => path === '/privacy-policy' || path === '/terms-and-conditions';

const priority = (path: PagePath) => {
    if (path === '/') return 1;
    if (path === '/services') return 0.9;
    if (isLegal(path)) return 0.3;
    return path === '/faq' ? 0.5 : 0.8;
};

export default function sitemap(): MetadataRoute.Sitemap {
    return (Object.keys(pageSeo) as PagePath[]).map((path) => ({
        url: absoluteUrl(path),
        lastModified: isLegal(path) ? LEGAL_UPDATED : UPDATED,
        changeFrequency: isLegal(path) ? 'yearly' : 'monthly',
        priority: priority(path),
        ...(images[path] && { images: images[path] }),
    }));
}
