"use client";
import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { ServicePageData } from '@/data/servicePagesData';
import { Crumb, HeroActions, SectionHead, RelatedServices, CtaBand } from '../ServiceSections';
import MotionProcess from '../MotionProcess';

/** Motion Graphics — cursor spotlight stage, kinetic marquee, outline grid. */
const SpotlightLayout = ({ page }: { page: ServicePageData }) => {
    const stageRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const stage = stageRef.current;
        if (!stage) return;
        // Touch screens have no cursor: drift the light slowly instead
        const noHover = globalThis.matchMedia?.('(hover: none)').matches;
        let frame = 0;
        let t = 0;
        if (noHover) {
            stage.style.setProperty('--r', '260px');
            const tick = () => {
                t += 0.008;
                stage.style.setProperty('--x', `${50 + Math.sin(t) * 30}%`);
                stage.style.setProperty('--y', `${45 + Math.cos(t * 1.3) * 20}%`);
                frame = requestAnimationFrame(tick);
            };
            frame = requestAnimationFrame(tick);
        }
        return () => cancelAnimationFrame(frame);
    }, []);

    const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`);
    };

    const onLeave = (e: React.PointerEvent<HTMLDivElement>) => {
        e.currentTarget.style.setProperty('--x', '50%');
        e.currentTarget.style.setProperty('--y', '45%');
    };

    const titles = page.offerings.map((o) => o.title);

    return (
        <>
            <section className="sd-spotlight-hero">
                <div className="sd-stage" ref={stageRef} onPointerMove={onMove} onPointerLeave={onLeave}>
                    <div className="sd-stage-ghost" aria-hidden="true">
                        <Image className="sd-img-cover" src={page.banner.image} alt="" sizes="100vw" priority />
                    </div>
                    <div className="sd-stage-img">
                        <Image className="sd-img-cover" src={page.banner.image} alt={page.banner.alt} priority sizes="100vw" />
                    </div>
                    <span className="sd-stage-hint" aria-hidden="true">Move to reveal</span>
                    <div className="sd-stage-content">
                        <Crumb page={page} />
                        <span className="sd-eyebrow">{page.overview.subtitle}</span>
                        <h1 className="sd-h1">{page.overview.title}</h1>
                        <p className="sd-lead">{page.overview.intro}</p>
                        <HeroActions page={page} />
                    </div>
                </div>
            </section>

            <section className="sd-section" style={{ paddingBottom: 60 }} aria-label="Motion formats">
                <div className="sd-marquee" aria-hidden="true">
                    <div className="sd-marquee-track">
                        {[...titles, ...titles].map((t, i) => <span key={`a-${i}`}>{t}</span>)}
                    </div>
                </div>
                <div className="sd-marquee sd-reverse" aria-hidden="true">
                    <div className="sd-marquee-track">
                        {[...titles, ...titles].reverse().map((t, i) => <span key={`b-${i}`}>{t}</span>)}
                    </div>
                </div>
            </section>

            <section className="sd-section" style={{ paddingTop: 40 }}>
                <div className="sd-container">
                    <SectionHead eyebrow="What we animate" title={<>Every frame <span className="sd-gradient-text">on brand</span></>} text={page.tagline} />
                    <div className="sd-motion-grid">
                        {page.offerings.map((o, i) => (
                            <div key={o.title}>
                                <div className="tp_fade_anim" data-delay={`.${(i % 3) + 2}`}>
                                    <span className="sd-step-num">{String(i + 1).padStart(2, '0')}</span>
                                    <h3 className="sd-h3">{o.title}</h3>
                                    <p className="sd-text">{o.text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <MotionProcess page={page} />
            <CtaBand page={page} />
            <RelatedServices page={page} />
        </>
    );
};

export default SpotlightLayout;
