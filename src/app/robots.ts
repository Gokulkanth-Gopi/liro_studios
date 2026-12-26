import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';

/**
 * Everything public may be crawled, by search engines and by AI assistants
 * (Googlebot, Bingbot, OAI-SearchBot, GPTBot, Google-Extended, ClaudeBot,
 * PerplexityBot and others all follow the "*" rule).
 *
 * To stay in AI answers but keep content out of model training, add:
 *   { userAgent: ['GPTBot', 'Google-Extended'], disallow: '/' }
 */
export default function robots(): MetadataRoute.Robots {
    return {
        rules: { userAgent: '*', allow: '/' },
        sitemap: `${siteConfig.url}/sitemap.xml`,
    };
}
