import FaqMain from '@/pages/faq/FaqMain';
import { Metadata } from 'next';
import { ogImage } from '@/config/site';

export const metadata: Metadata = {
    alternates: { canonical: "/faq-light" },
    openGraph: { images: [ogImage], siteName: "Liro Studios", type: "website", url: "/faq-light", title: "FAQ - Liro Studios", description: "Answers to common questions about working with Liro Studios: getting started, our process, project timelines and how collaborations begin." },
    title: "FAQ - Liro Studios",
    description: "Answers to common questions about working with Liro Studios: getting started, our process, project timelines and how collaborations begin.",
};

const page = () => {
    return (
        <FaqMain />
    );
};

export default page;