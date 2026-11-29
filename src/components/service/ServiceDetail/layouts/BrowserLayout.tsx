"use client";
import { useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ServicePageData } from '@/data/servicePagesData';
import { Crumb, HeroActions, SectionHead, ProcessSection, RelatedServices, CtaBand } from '../ServiceSections';
import previewUx from '../../../../../public/assets/img/services/gen_web.png';
import previewResponsive from '../../../../../public/assets/img/services/Webdesign.webp';
import previewShop from '../../../../../public/assets/img/Portfolio - Banner Img/Website-Assets.jpg';
import previewAccess from '../../../../../public/assets/img/services/gen_matte_web.png';
import previewLanding from '../../../../../public/assets/img/services/digitalmarketing.webp';
import previewCare from '../../../../../public/assets/img/services/service-process.webp';

/** Preview shown when a "What we build" card is hovered, in offering order */
const previews = [previewUx, previewResponsive, previewShop, previewAccess, previewLanding, previewCare];

gsap.registerPlugin(ScrollTrigger);

/** Web Design — browser mock-up that flattens on scroll, bento grid. */
const BrowserLayout = ({ page }: { page: ServicePageData }) => {
    const browserRef = useRef<HTMLDivElement>(null);

    useGSAP(() => {
        if (!browserRef.current || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
        gsap.fromTo(
            browserRef.current,
            { rotateX: 24, scale: 0.94 },
            {
                rotateX: 0,
                scale: 1,
                ease: 'none',
                scrollTrigger: { trigger: browserRef.current, start: 'top 95%', end: 'top 25%', scrub: true },
            },
        );
    });

    return (
        <>
            <section className="sd-browser-hero">
                <div className="sd-container">
                    <Crumb page={page} />
                    <div className="tp_fade_anim" data-delay=".2">
                        <span className="sd-pill" style={{ marginBottom: 28 }}>{page.overview.subtitle}</span>
                        <h1 className="sd-h1">{page.overview.title.replace(/ to /i, ' to ')}</h1>
                        <p className="sd-lead">{page.overview.intro}</p>
                    </div>
                    <div className="tp_fade_anim" data-delay=".4">
                        <HeroActions page={page} />
                    </div>

                    <div className="sd-browser-stage">
                        <div className="sd-browser" ref={browserRef}>
                            <div className="sd-browser-bar" aria-hidden="true">
                                <span className="sd-dots"><i /><i /><i /></span>
                                <span className="sd-url">yourbrand.com</span>
                            </div>
                            <div className="sd-browser-view">
                                <Image className="sd-img-cover" src={page.banner.image} alt={page.banner.alt} priority sizes="(max-width: 1100px) 100vw, 1100px" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="sd-section">
                <div className="sd-container">
                    <SectionHead eyebrow="What we build" title={<>Design and code, <span className="sd-gradient-text">in sync</span></>} text={page.tagline} />
                    <div className="wb-grid">
                        {page.offerings.map((o, i) => {
                            const preview = previews[i % previews.length]!;
                            const slug = o.title.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
                            return (
                                <article key={o.title} className="wb-card" tabIndex={0}>
                                    <div className="wb-bar" aria-hidden="true">
                                        <span className="sd-dots"><i /><i /><i /></span>
                                        <span className="wb-url">yourbrand.com/{slug}</span>
                                    </div>
                                    <div className="wb-view">
                                        <Image className="sd-img-cover wb-preview" src={preview} alt="" sizes="(max-width: 767px) 100vw, 420px" />
                                        <div className="wb-body">
                                            <span className="wb-index">{String(i + 1).padStart(2, '0')}</span>
                                            <h3 className="sd-h3">{o.title}</h3>
                                            <p className="sd-text">{o.text}</p>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </section>

            <ProcessSection page={page} variant="columns" />
            <CtaBand page={page} />
            <RelatedServices page={page} />
        </>
    );
};

export default BrowserLayout;
