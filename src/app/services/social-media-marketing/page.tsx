import SocialMediaMarketingPage from '@/components/service/SocialMediaMarketing/SocialMediaMarketingPage';
import JsonLd from '@/components/seo/JsonLd';
import { pageGraph } from '@/components/seo/structuredData';
import { pageMetadata } from '@/config/seo';

const offerings = ['Content Strategy', 'Community Management', 'Influencer Marketing', 'Social Analytics'];

export const metadata = pageMetadata('/services/social-media-marketing');

const page = () => (
    <>
        <JsonLd data={pageGraph('/services/social-media-marketing', { offerings })} />
        <SocialMediaMarketingPage />
    </>
);

export default page;
