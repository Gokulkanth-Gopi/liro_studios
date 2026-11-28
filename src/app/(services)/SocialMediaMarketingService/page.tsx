import SocialMediaMarketingMain from '@/pages/services/SocialMediaMarketing/SocialMediaMarketingMain';
import { Metadata } from 'next';
import { ogImage } from '@/config/site';

export const metadata: Metadata = {
    alternates: { canonical: "/SocialMediaMarketingService" },
    openGraph: { images: [ogImage], siteName: "Liro Studios", type: "website", url: "/SocialMediaMarketingService", title: "Social Media Marketing Services - Liro Studios", description: "Amplify your brand voice and engage your ideal audience across all social platforms with Liro Studios' expert social media marketing services." },
    title: "Social Media Marketing Services - Liro Studios",
    description: "Amplify your brand voice and engage your ideal audience across all social platforms with Liro Studios' expert social media marketing services.",
};

const page = () => {
    return (
        <SocialMediaMarketingMain />
    );
};

export default page;
