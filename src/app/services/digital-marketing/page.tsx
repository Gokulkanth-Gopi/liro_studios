import DigitalMarketingService from '@/views/services/DigitalMarketing/DigitalMarketingService';
import JsonLd from '@/components/seo/JsonLd';
import { pageGraph } from '@/components/seo/structuredData';
import { pageMetadata } from '@/config/seo';

const offerings = ['Technical SEO', 'PPC Management', 'Conversion Rate Optimization (CRO)', 'Email Automation'];

export const metadata = pageMetadata('/services/digital-marketing');

const page = () => (
    <>
        <JsonLd data={pageGraph('/services/digital-marketing', { offerings })} />
        <DigitalMarketingService />
    </>
);

export default page;
