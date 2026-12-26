import ServiceDetailMain from '@/components/service/ServiceDetail/ServiceDetailMain';
import JsonLd from '@/components/seo/JsonLd';
import { pageGraph } from '@/components/seo/structuredData';
import { pageMetadata } from '@/config/seo';
import { getServicePage } from '@/data/servicePagesData';

const offerings = getServicePage('content-production').offerings.map((o) => o.title);

export const metadata = pageMetadata('/services/content-production');

const page = () => (
    <>
        <JsonLd data={pageGraph('/services/content-production', { offerings })} />
        <ServiceDetailMain slug="content-production" />
    </>
);

export default page;
