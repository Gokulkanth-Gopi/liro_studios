import LegalPageMain from '@/components/legal/LegalPageMain';
import JsonLd from '@/components/seo/JsonLd';
import { pageGraph } from '@/components/seo/structuredData';
import { pageMetadata } from '@/config/seo';
import { termsAndConditions } from '@/data/legalPages';

export const metadata = pageMetadata('/terms-and-conditions');

export default function Page() {
    return (
        <>
            <JsonLd data={pageGraph('/terms-and-conditions')} />
            <LegalPageMain page={termsAndConditions} />
        </>
    );
}
