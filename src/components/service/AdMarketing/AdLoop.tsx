"use client";
/** Audit, plan, launch, then round and round: the line draws as you scroll and never ends. */
import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ServicePageData } from '@/data/servicePagesData';
import { SectionHead } from '../ServiceDetail/ServiceSections';

gsap.registerPlugin(ScrollTrigger);

const AdLoop = ({ page }: { page: ServicePageData }) => {
    const root = useRef<HTMLDivElement>(null);
    useGSAP(() => {
        if (globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const el = root.current;
        if (!el) return;
        gsap.fromTo(el, { '--draw': 0 }, { '--draw': 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'top 25%', scrub: 0.6 } });
    }, { scope: root });

    return (
        <section className="sd-section" id="process">
            <div className="sd-container">
                <SectionHead eyebrow="How we work" title={<>Four steps, and the last one <span className="sd-gradient-text">never stops</span></>} text={page.processIntro.text} />
                <div className="am-loop" ref={root}>
                    <svg viewBox="0 0 1180 300" aria-hidden="true">
                        <defs>
                            <linearGradient id="am-loop-ink" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1180" y2="0">
                                <stop offset="0" stopColor="#3f5493" /><stop offset=".55" stopColor="#4fb3c9" /><stop offset="1" stopColor="#69c45b" />
                            </linearGradient>
                        </defs>
                        <path className="am-loop-bed" d="M8 150H885" />
                        <circle className="am-loop-bed" cx="1010" cy="150" r="125" />
                        <path className="am-loop-line" d="M8 150H885A125 125 0 0 1 1135 150A125 125 0 0 1 885 150" pathLength={1} />
                        <g className="am-loop-run"><circle cx="1010" cy="25" r="11" /></g>
                        <text x="1010" y="146" textAnchor="middle">Every</text>
                        <text x="1010" y="178" textAnchor="middle">week</text>
                    </svg>
                    <ol>
                        {page.process.map((s) => <li key={s.title}><h3 className="sd-h3">{s.title}</h3><p className="sd-text">{s.text}</p></li>)}
                    </ol>
                </div>
            </div>
        </section>
    );
};

export default AdLoop;
