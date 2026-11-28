import ServiceFourMain from '@/pages/services/service-main/Service';
import { Metadata } from 'next';
import { ogImage } from '@/config/site';

export const metadata: Metadata = {
    alternates: { canonical: "/service" },
    openGraph: { images: [ogImage], siteName: "Liro Studios", type: "website", url: "/service", title: "Our Services - Digital Marketing, Branding & Web Design | Liro Studios", description: "Explore Liro Studios' comprehensive digital services: Digital Marketing, Branding, Social Media, Content Production, and Web Design. We scale ambitious brands." },
    title: "Our Services - Digital Marketing, Branding & Web Design | Liro Studios",
    description: "Explore Liro Studios' comprehensive digital services: Digital Marketing, Branding, Social Media, Content Production, and Web Design. We scale ambitious brands.",
};

const page = () => {
    return (
        <ServiceFourMain />
    );
};

export default page;