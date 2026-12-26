import BrandingService from '@/views/services/Branding/BrandingService';
import JsonLd from '@/components/seo/JsonLd';
import { pageGraph } from '@/components/seo/structuredData';
import { pageMetadata } from '@/config/seo';

const offerings = ['Brand Strategy', 'Visual Identity System', 'Typography & Color Theory', 'Brand Guidelines'];

export const metadata = pageMetadata('/services/branding');

const page = () => (
    <>
        <JsonLd data={pageGraph('/services/branding', { offerings })} />
        <BrandingService />
    </>
);

export default page;
