import { Metadata } from 'next';
import LegalPageMain from '@/components/legal/LegalPageMain';
import { privacyPolicy } from '@/data/legalPages';
import { ogImage } from '@/config/site';

export const metadata: Metadata = {
    title: 'Privacy Policy - Liro Studios',
    description: privacyPolicy.description,
    alternates: { canonical: '/privacy-policy' },
    openGraph: { images: [ogImage], siteName: 'Liro Studios', type: 'website', url: '/privacy-policy', title: 'Privacy Policy - Liro Studios', description: privacyPolicy.description },
};

export default function Page() {
    return <LegalPageMain page={privacyPolicy} />;
}
