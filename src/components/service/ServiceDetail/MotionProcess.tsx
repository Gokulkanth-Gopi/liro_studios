"use client";
/**
 * Motion Graphics process: each step gets its own stretch of scroll while one
 * panel shows that stage of the Liro mark being made.
 * Desktop: the panel is pinned while the steps scroll past.
 * Mobile: steps stack, each with its own picture.
 */
import { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ServicePageData } from '@/data/servicePagesData';
import { processScenes } from '@/components/service/MotionGraphics/ProcessScenes';

gsap.registerPlugin(ScrollTrigger);

const MotionProcess = ({ page }: { page: ServicePageData }) => {
    const sectionRef = useRef<HTMLElement>(null);
    const mediaRef = useRef<HTMLDivElement>(null);
    const [active, setActive] = useState(0);
    const steps = page.process.slice(0, processScenes.length);

    // Desktop: pin the panel through the steps; activate the step in view
    useGSAP(() => {
        const section = sectionRef.current;
        const media = mediaRef.current;
        if (!section || !media) return;
        const mm = gsap.matchMedia();
        mm.add('(min-width: 992px)', () => {
            const list = section.querySelector<HTMLElement>('.mp-steps');
            if (!list) return;
            ScrollTrigger.create({
                trigger: list,
                start: 'top 120px',
                end: () => `bottom ${120 + media.offsetHeight}px`,
                pin: media,
                pinSpacing: false,
                invalidateOnRefresh: true,
            });
            section.querySelectorAll<HTMLElement>('.mp-step').forEach((el, i) => {
                ScrollTrigger.create({
                    trigger: el,
                    start: 'top 55%',
                    end: 'bottom 55%',
                    onToggle: (self) => self.isActive && setActive(i),
                });
            });
        });
        return () => mm.revert();
    }, { scope: sectionRef });

    return (
        <section className="sd-section mp-section" id="process" ref={sectionRef} aria-labelledby={`${page.slug}-process`}>
            <div className="sd-container">
                <div className="sd-head">
                    <div className="tp_fade_anim">
                        <span className="sd-eyebrow">How we work</span>
                        <h2 className="sd-h2" id={`${page.slug}-process`}>From sketch <span className="sd-gradient-text">to screen</span></h2>
                    </div>
                    <p className="sd-lead tp_fade_anim" data-delay=".3">{page.processIntro.text}</p>
                </div>

                <div className="mp-grid">
                    <ol className="mp-steps">
                        {steps.map((step, i) => {
                            const Scene = processScenes[i]!;
                            return (
                                <li key={step.title} className={`mp-step ${i === active ? 'is-active' : ''}`}>
                                    <div className={`mp-step-scene ms-scene is-scene-${i + 1}`} aria-hidden="true"><Scene /></div>
                                    <h3 className="sd-h3">{step.title}</h3>
                                    <p className="sd-text">{step.text}</p>
                                </li>
                            );
                        })}
                    </ol>

                    <div className="mp-media" ref={mediaRef} aria-hidden="true">
                        <div className="mp-frame">
                            {steps.map((step, i) => {
                                const Scene = processScenes[i]!;
                                return <div key={step.title} className={`ms-scene is-scene-${i + 1} ${i === active ? 'is-on' : ''}`}>{i === active && <Scene />}</div>;
                            })}
                        </div>
                        <div className="mp-progress">
                            {steps.map((s, i) => (
                                <i key={s.title} className={i <= active ? 'is-done' : ''} />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default MotionProcess;
