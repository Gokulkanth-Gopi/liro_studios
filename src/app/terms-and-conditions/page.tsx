import { Metadata } from 'next';
import LegalPageMain from '@/components/legal/LegalPageMain';
import { termsAndConditions } from '@/data/legalPages';
import { ogImage } from '@/config/site';

export const metadata: Metadata = {
    title: 'Terms & Conditions - Liro Studios',
    description: termsAndConditions.description,
    alternates: { canonical: '/terms-and-conditions' },
    openGraph: { images: [ogImage], siteName: 'Liro Studios', type: 'website', url: '/terms-and-conditions', title: 'Terms & Conditions - Liro Studios', description: termsAndConditions.description },
};

export default function Page() {
    return <LegalPageMain page={termsAndConditions} />;
}
