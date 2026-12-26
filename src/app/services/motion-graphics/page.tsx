import ServiceDetailMain from '@/components/service/ServiceDetail/ServiceDetailMain';
import JsonLd from '@/components/seo/JsonLd';
import { pageGraph } from '@/components/seo/structuredData';
import { pageMetadata } from '@/config/seo';
import { getServicePage } from '@/data/servicePagesData';

const offerings = getServicePage('motion-graphics').offerings.map((o) => o.title);

export const metadata = pageMetadata('/services/motion-graphics');

const page = () => (
    <>
        <JsonLd data={pageGraph('/services/motion-graphics', { offerings })} />
        <ServiceDetailMain slug="motion-graphics" />
    </>
);

export default page;
