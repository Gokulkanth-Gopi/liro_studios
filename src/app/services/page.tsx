import Services from '@/views/services/service-main/Service';
import JsonLd from '@/components/seo/JsonLd';
import { pageGraph } from '@/components/seo/structuredData';
import { pageMetadata } from '@/config/seo';

export const metadata = pageMetadata('/services');

const page = () => (
    <>
        <JsonLd data={pageGraph('/services')} />
        <Services />
    </>
);

export default page;
