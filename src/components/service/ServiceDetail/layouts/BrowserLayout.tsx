"use client";
import { useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ServicePageData } from '@/data/servicePagesData';
import { Crumb, HeroActions, SectionHead, ProcessSection, RelatedServices, CtaBand } from '../ServiceSections';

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

    const [first, ...rest] = page.offerings;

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
                    <div className="sd-bento">
                        {first && <div className="sd-bento-cell sd-bento-feature tp_fade_anim">
                            <Image className="sd-img-cover" src={page.processIntro.image} alt={page.processIntro.imageAlt} sizes="(max-width: 991px) 100vw, 600px" />
                            <div>
                                <h3 className="sd-h3">{first.title}</h3>
                                <p className="sd-text">{first.text}</p>
                            </div>
                        </div>}
                        {rest.map((o, i) => (
                            <div key={o.title} className={`sd-bento-cell tp_fade_anim ${i === 2 ? 'sd-bento-wide' : ''}`} data-delay={`.${(i % 3) + 2}`}>
                                <span className="sd-bento-index">{String(i + 2).padStart(2, '0')}</span>
                                <h3 className="sd-h3">{o.title}</h3>
                                <p className="sd-text">{o.text}</p>
                            </div>
                        ))}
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
