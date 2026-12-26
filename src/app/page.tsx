import HomeMain from '@/views/homes/HomeMain';
import JsonLd from '@/components/seo/JsonLd';
import { pageGraph } from '@/components/seo/structuredData';
import { pageMetadata } from '@/config/seo';

export const metadata = pageMetadata('/');

export default function Home() {
    return (
        <>
            <JsonLd data={pageGraph('/')} />
            <HomeMain />
        </>
    );
}
