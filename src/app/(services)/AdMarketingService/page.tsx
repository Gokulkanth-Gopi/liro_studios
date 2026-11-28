import ServiceDetailMain from '@/components/service/ServiceDetail/ServiceDetailMain';
import { getServicePage } from '@/data/servicePagesData';
import { Metadata } from 'next';
import { ogImage } from '@/config/site';

const service = getServicePage('ad-marketing');

export const metadata: Metadata = {
    alternates: { canonical: service.path },
    openGraph: { images: [ogImage], siteName: 'Liro Studios', type: 'website', title: service.metaTitle, description: service.metaDescription, url: service.path },
    title: service.metaTitle,
    description: service.metaDescription,
};

const page = () => {
    return (
        <ServiceDetailMain slug="ad-marketing" />
    );
};

export default page;
