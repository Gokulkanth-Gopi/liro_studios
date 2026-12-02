import SocialMediaMarketingPage from '@/components/service/SocialMediaMarketing/SocialMediaMarketingPage';
import { Metadata } from 'next';
import { ogImage } from '@/config/site';

export const metadata: Metadata = {
    alternates: { canonical: "/SocialMediaMarketingService" },
    openGraph: { images: [ogImage], siteName: "Liro Studios", type: "website", url: "/SocialMediaMarketingService", title: "Social Media Marketing Services - Liro Studios", description: "Content strategy, creation, community management, influencer and paid social on Instagram, Facebook, LinkedIn, YouTube and WhatsApp. Social media marketing by Liro Studios." },
    title: "Social Media Marketing Services - Liro Studios",
    description: "Content strategy, creation, community management, influencer and paid social on Instagram, Facebook, LinkedIn, YouTube and WhatsApp. Social media marketing by Liro Studios.",
};

const page = () => {
    return (
        <SocialMediaMarketingPage />
    );
};

export default page;
