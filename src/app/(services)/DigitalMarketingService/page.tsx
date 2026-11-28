
import PortfolioDetailsCreativeSlider from '@/pages/services/DigitalMarketing/DigitalMarketingService';
import { Metadata } from 'next';
import { ogImage } from '@/config/site';

export const metadata: Metadata = {
    alternates: { canonical: "/DigitalMarketingService" },
    openGraph: { images: [ogImage], siteName: "Liro Studios", type: "website", url: "/DigitalMarketingService", title: "Digital Marketing Services - Liro Studios", description: "Drive revenue with Liro Studios' data-driven digital marketing services. Technical SEO, PPC, CRO, and email automation strategies that maximize your ROI." },
    title: "Digital Marketing Services - Liro Studios",
    description: "Drive revenue with Liro Studios' data-driven digital marketing services. Technical SEO, PPC, CRO, and email automation strategies that maximize your ROI.",
};

const page = () => {
    return (
        <PortfolioDetailsCreativeSlider />
    );
};

export default page;



