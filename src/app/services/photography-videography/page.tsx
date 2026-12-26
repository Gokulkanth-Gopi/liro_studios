import ServiceDetailMain from '@/components/service/ServiceDetail/ServiceDetailMain';
import JsonLd from '@/components/seo/JsonLd';
import { pageGraph } from '@/components/seo/structuredData';
import { pageMetadata } from '@/config/seo';
import { getServicePage } from '@/data/servicePagesData';

const offerings = getServicePage('photography-videography').offerings.map((o) => o.title);

export const metadata = pageMetadata('/services/photography-videography');

const page = () => (
    <>
        <JsonLd data={pageGraph('/services/photography-videography', { offerings })} />
        <ServiceDetailMain slug="photography-videography" />
    </>
);

export default page;
