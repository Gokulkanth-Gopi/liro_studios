/**
 * schema.org descriptions of the business and its pages. Every fact here is
 * also visible on the site. Add ratings, opening hours or a street address only
 * when they are real and shown on a page.
 */
import { siteConfig } from '@/config/site';
import { absoluteUrl, pageSeo, type PagePath } from '@/config/seo';
import type { Faq } from '@/data/faqs';

const ORG_ID = `${siteConfig.url}/#organization`;
const SITE_ID = `${siteConfig.url}/#website`;

const servicePaths = (Object.keys(pageSeo) as PagePath[]).filter((p) => p.startsWith('/services/'));

export const siteGraph = {
    '@context': 'https://schema.org',
    '@graph': [
        {
            '@type': 'ProfessionalService',
            '@id': ORG_ID,
            name: siteConfig.name,
            slogan: siteConfig.tagline,
            url: siteConfig.url,
            description: siteConfig.description,
            logo: { '@type': 'ImageObject', url: `${siteConfig.url}/assets/img/logo/logo.png` },
            image: `${siteConfig.url}/opengraph-image`,
            email: siteConfig.email,
            telephone: siteConfig.phoneE164,
            address: {
                '@type': 'PostalAddress',
                addressLocality: siteConfig.locality,
                addressRegion: siteConfig.region,
                addressCountry: siteConfig.country,
            },
            areaServed: [
                { '@type': 'City', name: siteConfig.locality },
                { '@type': 'State', name: siteConfig.region },
                { '@type': 'Country', name: 'India' },
            ],
            contactPoint: {
                '@type': 'ContactPoint',
                contactType: 'customer service',
                telephone: siteConfig.phoneE164,
                email: siteConfig.email,
                url: absoluteUrl('/contact'),
            },
            knowsAbout: servicePaths.map((p) => pageSeo[p].name),
            hasOfferCatalog: {
                '@type': 'OfferCatalog',
                name: 'Services',
                itemListElement: servicePaths.map((p) => ({
                    '@type': 'Offer',
                    itemOffered: { '@type': 'Service', '@id': `${absoluteUrl(p)}#service`, name: pageSeo[p].name, url: absoluteUrl(p) },
                })),
            },
            sameAs: siteConfig.sameAs,
        },
        {
            '@type': 'WebSite',
            '@id': SITE_ID,
            url: siteConfig.url,
            name: siteConfig.name,
            inLanguage: 'en-IN',
            publisher: { '@id': ORG_ID },
        },
    ],
};

const pageType = (path: PagePath) => {
    if (path === '/contact') return 'ContactPage';
    if (path === '/services') return 'CollectionPage';
    if (path === '/faq') return 'FAQPage';
    return 'WebPage';
};

const breadcrumbs = (path: PagePath) => {
    const trail: PagePath[] = ['/'];
    if (path.startsWith('/services/')) trail.push('/services');
    trail.push(path);
    return {
        '@type': 'BreadcrumbList',
        '@id': `${absoluteUrl(path)}#breadcrumb`,
        itemListElement: trail.map((p, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: pageSeo[p].name,
            item: absoluteUrl(p),
        })),
    };
};

export const pageGraph = (path: PagePath, { faqs, offerings }: { faqs?: Faq[]; offerings?: string[] } = {}) => {
    const url = absoluteUrl(path);
    const isService = path.startsWith('/services/');
    const { name, title, description } = pageSeo[path];
    const graph: object[] = [
        {
            '@type': pageType(path),
            '@id': `${url}#webpage`,
            url,
            name: title,
            description,
            inLanguage: 'en-IN',
            isPartOf: { '@id': SITE_ID },
            about: { '@id': isService ? `${url}#service` : ORG_ID },
            ...(path !== '/' && { breadcrumb: { '@id': `${url}#breadcrumb` } }),
            ...(path === '/faq' && faqs && {
                mainEntity: faqs.map((f) => ({
                    '@type': 'Question',
                    name: f.question,
                    acceptedAnswer: { '@type': 'Answer', text: f.answer },
                })),
            }),
            ...(path === '/services' && {
                mainEntity: {
                    '@type': 'ItemList',
                    itemListElement: servicePaths.map((p, i) => ({
                        '@type': 'ListItem',
                        position: i + 1,
                        name: pageSeo[p].name,
                        url: absoluteUrl(p),
                    })),
                },
            }),
        },
    ];
    if (path !== '/') graph.push(breadcrumbs(path));
    if (isService) {
        graph.push({
            '@type': 'Service',
            '@id': `${url}#service`,
            name,
            serviceType: name,
            description,
            url,
            provider: { '@id': ORG_ID },
            areaServed: { '@type': 'Country', name: 'India' },
            ...(offerings && {
                hasOfferCatalog: {
                    '@type': 'OfferCatalog',
                    name: `${name} services`,
                    itemListElement: offerings.map((o) => ({
                        '@type': 'Offer',
                        itemOffered: { '@type': 'Service', name: o },
                    })),
                },
            }),
        });
    }
    return { '@context': 'https://schema.org', '@graph': graph };
};
