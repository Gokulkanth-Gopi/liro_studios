"use client";
import { ServicePageData } from '@/data/servicePagesData';
import { SectionHead, RelatedServices, CtaBand } from '../ServiceSections';
import AdMaker from '@/components/service/AdMarketing/AdMaker';
import AdDesk from '@/components/service/AdMarketing/AdDesk';
import AdTest from '@/components/service/AdMarketing/AdTest';
import AdLoop from '@/components/service/AdMarketing/AdLoop';
import '@/components/service/AdMarketing/ad-marketing.scss';

/** Ad Marketing — make an ad, see what we run, test four ads against each other. */
const ArcLayout = ({ page }: { page: ServicePageData }) => (
    <>
        <AdMaker page={page} />

        <section className="sd-section">
            <div className="sd-container">
                <SectionHead eyebrow="What we run" title={<>Campaigns that <span className="sd-gradient-text">pay back</span></>} text={page.tagline} />
                <AdDesk page={page} />
            </div>
        </section>

        <section className="sd-section am-test-section">
            <div className="sd-container">
                <SectionHead eyebrow="Why it works" title={<>Four ads go in. <span className="sd-gradient-text">Which one wins?</span></>} text="We don’t guess which ad is best. We run a few side by side and let your customers decide where the money goes." />
                <AdTest />
            </div>
        </section>

        <AdLoop page={page} />
        <CtaBand page={page} />
        <RelatedServices page={page} />
    </>
);

export default ArcLayout;
