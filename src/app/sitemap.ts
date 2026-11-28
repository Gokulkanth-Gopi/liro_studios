import type { MetadataRoute } from 'next';
import { siteConfig, sitePages } from '@/config/site';

export default function sitemap(): MetadataRoute.Sitemap {
    const lastModified = new Date();
    return sitePages.map(({ path, priority }) => ({
        url: `${siteConfig.url}${path === '/' ? '' : path}`,
        lastModified,
        changeFrequency: 'monthly',
        priority,
    }));
}
