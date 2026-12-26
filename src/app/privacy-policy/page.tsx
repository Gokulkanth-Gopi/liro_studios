import LegalPageMain from '@/components/legal/LegalPageMain';
import JsonLd from '@/components/seo/JsonLd';
import { pageGraph } from '@/components/seo/structuredData';
import { pageMetadata } from '@/config/seo';
import { privacyPolicy } from '@/data/legalPages';

export const metadata = pageMetadata('/privacy-policy');

export default function Page() {
    return (
        <>
            <JsonLd data={pageGraph('/privacy-policy')} />
            <LegalPageMain page={privacyPolicy} />
        </>
    );
}
