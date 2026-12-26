import ServiceDetailMain from '@/components/service/ServiceDetail/ServiceDetailMain';
import JsonLd from '@/components/seo/JsonLd';
import { pageGraph } from '@/components/seo/structuredData';
import { pageMetadata } from '@/config/seo';
import { getServicePage } from '@/data/servicePagesData';

const offerings = getServicePage('ad-marketing').offerings.map((o) => o.title);

export const metadata = pageMetadata('/services/ad-marketing');

const page = () => (
    <>
        <JsonLd data={pageGraph('/services/ad-marketing', { offerings })} />
        <ServiceDetailMain slug="ad-marketing" />
    </>
);

export default page;
