import FaqMain from '@/views/faq/FaqMain';
import JsonLd from '@/components/seo/JsonLd';
import { pageGraph } from '@/components/seo/structuredData';
import { pageMetadata } from '@/config/seo';
import { generalFaqs } from '@/data/faqs';

export const metadata = pageMetadata('/faq');

const page = () => (
    <>
        <JsonLd data={pageGraph('/faq', { faqs: generalFaqs })} />
        <FaqMain />
    </>
);

export default page;
