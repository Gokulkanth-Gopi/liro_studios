import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: '*',
                allow: '/',
                // Internal template routes that are not real pages
                disallow: ['/under-construction', '/error', '/homes/', '/contacts/', '/portfolios/', '/services/'],
            },
        ],
        sitemap: `${siteConfig.url}/sitemap.xml`,
    };
}
