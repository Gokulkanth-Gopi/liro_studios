import ServiceDetailMain from '@/components/service/ServiceDetail/ServiceDetailMain';
import JsonLd from '@/components/seo/JsonLd';
import { pageGraph } from '@/components/seo/structuredData';
import { pageMetadata } from '@/config/seo';
import { getServicePage } from '@/data/servicePagesData';

const offerings = getServicePage('business-analytics').offerings.map((o) => o.title);

export const metadata = pageMetadata('/services/business-analytics');

const page = () => (
    <>
        <JsonLd data={pageGraph('/services/business-analytics', { offerings })} />
        <ServiceDetailMain slug="business-analytics" />
    </>
);

export default page;
