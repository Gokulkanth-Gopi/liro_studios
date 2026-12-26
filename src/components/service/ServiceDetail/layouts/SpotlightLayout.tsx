"use client";
import { ServicePageData } from '@/data/servicePagesData';
import { SectionHead, RelatedServices, CtaBand } from '../ServiceSections';
import MotionProcess from '../MotionProcess';
import MotionHero from '@/components/service/MotionGraphics/MotionHero';
import MotionTiles from '@/components/service/MotionGraphics/MotionTiles';
import '@/components/service/MotionGraphics/motion-graphics.scss';

/** Motion Graphics — the Liro logo animated on a real timeline, then in every format we make. */
const SpotlightLayout = ({ page }: { page: ServicePageData }) => (
    <>
        <MotionHero page={page} />

        <section className="sd-section">
            <div className="sd-container">
                <SectionHead eyebrow="What we animate" title={<>One logo, <span className="sd-gradient-text">six ways to move</span></>} text={page.tagline} />
                <MotionTiles page={page} />
            </div>
        </section>

        <MotionProcess page={page} />
        <CtaBand page={page} />
        <RelatedServices page={page} />
    </>
);

export default SpotlightLayout;
