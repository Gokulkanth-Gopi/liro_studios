"use client";
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ServicePageData } from '@/data/servicePagesData';
import { Crumb, HeroActions, SectionHead, ProcessSection, RelatedServices, CtaBand } from '../ServiceSections';
import PhotoTicketSlider from '../PhotoTicketSlider';
import GradeCompare from '../GradeCompare';

const serif = { fontFamily: 'var(--font-playfair-display), serif', fontWeight: 500 };

/** Recording clock in the corner of the hero viewfinder. */
const RecClock = () => {
    const [sec, setSec] = useState(0);
    useEffect(() => {
        const id = window.setInterval(() => setSec((s) => s + 1), 1000);
        return () => clearInterval(id);
    }, []);
    return <span className="sd-rec" aria-hidden="true">REC {String(Math.floor(sec / 60)).padStart(2, '0')}:{String(sec % 60).padStart(2, '0')}</span>;
};

/** Photography & Videography — viewfinder hero, service slider with picker, grade comparison, process. */
const GalleryLayout = ({ page }: { page: ServicePageData }) => {
    const root = useRef<HTMLDivElement>(null);

    useGSAP(() => {
        gsap.registerPlugin(ScrollTrigger);
        const mm = gsap.matchMedia();
        mm.add('(prefers-reduced-motion: no-preference)', () => {
            // Hero photo drifts slower than the page
            gsap.to('.gl-parallax', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.sd-gallery-hero', start: 'top top', end: 'bottom top', scrub: true } });
            // The process line fills while scrolling; each number lights up as the line reaches it
            const list = root.current?.querySelector('.sd-timeline');
            if (list) {
                gsap.fromTo(list, { '--line': 0 }, { '--line': 1, ease: 'none', scrollTrigger: { trigger: list, start: 'top 65%', end: 'bottom 65%', scrub: true } });
                list.querySelectorAll('li').forEach((li) => {
                    ScrollTrigger.create({ trigger: li, start: 'top 65%', toggleClass: { targets: li, className: 'is-lit' }, end: 'max' });
                });
            }
        });
        return () => mm.revert();
    }, { scope: root });

    return (
        <div ref={root}>
            <section className="sd-gallery-hero gl-hero">
                <div className="sd-gallery-bg">
                    <div className="gl-parallax">
                        <Image className="sd-img-cover" src={page.banner.image} alt={page.banner.alt} priority sizes="100vw" />
                    </div>
                </div>
                <div className="gl-focus" aria-hidden="true"><i /><i /><i /><i /></div>
                <RecClock />
                <div className="sd-container">
                    <Crumb page={page} />
                    <div className="sd-gallery-grid">
                        <div className="tp_fade_anim" data-delay=".2">
                            <span className="sd-eyebrow">{page.overview.subtitle}</span>
                            <h1 className="sd-h1">{page.overview.title}</h1>
                        </div>
                        <div className="tp_fade_anim" data-delay=".4">
                            <p className="sd-lead">{page.overview.intro}</p>
                            <HeroActions page={page} secondary="How a shoot works" />
                        </div>
                    </div>
                </div>
            </section>

            <section className="sd-section sd-filmroll-section">
                <div className="sd-container">
                    <SectionHead eyebrow="What we shoot" title={<>Every format, <em style={serif}>one crew</em></>} text={page.tagline} />
                </div>
                <PhotoTicketSlider offerings={page.offerings} />
            </section>

            <section className="sd-section">
                <div className="sd-container">
                    <SectionHead
                        eyebrow="After the shoot"
                        title={<>From camera <em style={serif}>to final</em></>}
                        text="Drag the handle. Light, contrast and colour are corrected by hand, and skin and fabric keep their real texture."
                    />
                    <GradeCompare />
                </div>
            </section>

            <div className="gl-process"><ProcessSection page={page} variant="timeline" /></div>
            <CtaBand page={page} />
            <RelatedServices page={page} />
        </div>
    );
};

export default GalleryLayout;
