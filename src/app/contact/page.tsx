import ContactMain from '@/views/contacts/ContactMain';
import JsonLd from '@/components/seo/JsonLd';
import { pageGraph } from '@/components/seo/structuredData';
import { pageMetadata } from '@/config/seo';

export const metadata = pageMetadata('/contact');

const page = () => (
    <>
        <JsonLd data={pageGraph('/contact')} />
        <ContactMain />
    </>
);

export default page;
