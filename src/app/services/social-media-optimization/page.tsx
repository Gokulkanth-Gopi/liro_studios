import ServiceDetailMain from '@/components/service/ServiceDetail/ServiceDetailMain';
import JsonLd from '@/components/seo/JsonLd';
import { pageGraph } from '@/components/seo/structuredData';
import { pageMetadata } from '@/config/seo';
import { getServicePage } from '@/data/servicePagesData';

const offerings = getServicePage('social-media-optimization').offerings.map((o) => o.title);

export const metadata = pageMetadata('/services/social-media-optimization');

const page = () => (
    <>
        <JsonLd data={pageGraph('/services/social-media-optimization', { offerings })} />
        <ServiceDetailMain slug="social-media-optimization" />
    </>
);

export default page;
