import ServiceDetailMain from '@/components/service/ServiceDetail/ServiceDetailMain';
import JsonLd from '@/components/seo/JsonLd';
import { pageGraph } from '@/components/seo/structuredData';
import { pageMetadata } from '@/config/seo';
import { getServicePage } from '@/data/servicePagesData';

const offerings = getServicePage('web-design').offerings.map((o) => o.title);

export const metadata = pageMetadata('/services/web-design');

const page = () => (
    <>
        <JsonLd data={pageGraph('/services/web-design', { offerings })} />
        <ServiceDetailMain slug="web-design" />
    </>
);

export default page;
