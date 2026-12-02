"use client";
import { useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ServicePageData } from '@/data/servicePagesData';
import { Crumb, HeroActions, SectionHead, ProcessSection, RelatedServices, CtaBand, HoverImageCard } from '../ServiceSections';
import luvPetzUi from '../../../../../public/assets/img/project-img/pro.webp';
import webDevices from '../../../../../public/assets/img/services/Webdesign.webp';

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

                    {/* Three site mock-ups: main window with two fanned behind it */}
                    <div className="sd-browser-stage sd-browser-trio">
                        <div className="sd-browser sd-browser-side sd-browser-left" aria-hidden="true">
                            <div className="sd-browser-bar">
                                <span className="sd-dots"><i /><i /><i /></span>
                                <span className="sd-url">luvpetz.in</span>
                            </div>
                            <div className="sd-browser-view">
                                <Image className="sd-img-cover" src={luvPetzUi} alt="" sizes="(max-width: 767px) 50vw, 520px" />
                            </div>
                        </div>
                        <div className="sd-browser sd-browser-side sd-browser-right" aria-hidden="true">
                            <div className="sd-browser-bar">
                                <span className="sd-dots"><i /><i /><i /></span>
                                <span className="sd-url">yourstore.com</span>
                            </div>
                            <div className="sd-browser-view">
                                <Image className="sd-img-cover" src={webDevices} alt="" sizes="(max-width: 767px) 50vw, 520px" />
                            </div>
                        </div>
                        <div className="sd-browser sd-browser-main" ref={browserRef}>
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
                    <div className="sd-hgrid">
                        {page.offerings.map((o, i) => (
                            <HoverImageCard
                                key={o.title}
                                index={i}
                                title={o.title}
                                text={o.text}
                                image={page.offeringImages?.[i]?.image}
                                alt={page.offeringImages?.[i]?.alt}
                                delay={`.${(i % 3) + 2}`}
                            />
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
