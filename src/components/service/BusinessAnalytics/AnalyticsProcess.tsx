"use client";
/**
 * "How we work" on Business Analytics: the same data moves through the four steps.
 * Large screens: the picture stays in place while scrolling carries it from step to step.
 * Phones, short windows and reduced motion: every step has its own picture.
 */
import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ServicePageData } from '@/data/servicePagesData';
import DataStage, { BrokenMark } from './DataStage';
import './analytics-process.scss';

/** Same condition as in analytics-process.scss */
const PINNED = '(min-width: 992px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)';

/** What the picture shows at each step */
const NOTES = [
    'Your data today: four places, some of it broken',
    'Fixed and joined in one place',
    'Enquiries per week, readable at a glance',
    'One clear thing to do first',
];

const Advice = ({ on }: { on: boolean }) => (
    <div className={on ? 'bap-advice is-on' : 'bap-advice'}>
        <span>Do this first</span>
        <b>Move more budget to Social</b>
        <p>It brings a growing share of the enquiries. Check again in four weeks.</p>
    </div>
);

const Note = ({ step }: { step: number }) => (
    <p className="bap-note">
        <span>{NOTES[step]}</span>
        {step === 0 ? <em><BrokenMark /> Broken or missing</em> : <em>Example data</em>}
    </p>
);

/** Starts one step behind and moves on when it comes into view. */
const StepPicture = ({ step }: { step: number }) => {
    const ref = useRef<HTMLDivElement>(null);
    const [seen, setSeen] = useState(false);
    useEffect(() => {
        const io = new IntersectionObserver(([entry]) => {
            if (!entry?.isIntersecting) return;
            setSeen(true);
            io.disconnect();
        }, { threshold: 0.55 });
        if (ref.current) io.observe(ref.current);
        return () => io.disconnect();
    }, []);
    return (
        <div className="bap-stage" ref={ref} aria-hidden="true">
            <Note step={step} />
            <DataStage size="small" step={seen ? step : Math.max(0, step - 1)} />
            {step === 3 && <Advice on={seen} />}
        </div>
    );
};

const AnalyticsProcess = ({ page }: { page: ServicePageData }) => {
    const rootRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<ScrollTrigger | null>(null);
    const [active, setActive] = useState(0);
    const count = page.process.length;

    useGSAP(() => {
        const mm = gsap.matchMedia();
        mm.add(PINNED, () => {
            const root = rootRef.current;
            if (!root) return undefined;
            triggerRef.current = ScrollTrigger.create({
                trigger: root,
                start: () => `top ${Math.max(90, (window.innerHeight - root.offsetHeight) / 2 + 30)}px`,
                end: () => `+=${window.innerHeight * 2.2}`,
                pin: true,
                invalidateOnRefresh: true,
                onUpdate: ({ progress }) => {
                    root.style.setProperty('--bap-progress', String(progress * count));
                    setActive(Math.min(count - 1, Math.floor(progress * count)));
                },
            });
            return () => {
                triggerRef.current = null;
            };
        });
        return () => mm.revert();
    }, { scope: rootRef });

    const goTo = (i: number) => {
        const t = triggerRef.current;
        if (!t) return;
        const y = t.start + ((i + 0.5) / count) * (t.end - t.start);
        const smoother = ScrollSmoother.get();
        if (smoother) smoother.scrollTo(y, true);
        else window.scrollTo({ top: y, behavior: 'smooth' });
    };

    return (
        <section className="sd-section" id="process" aria-labelledby={`${page.slug}-process`}>
            <div className="sd-container">
                <div className="sd-head">
                    <div className="tp_fade_anim">
                        <span className="sd-eyebrow">How we work</span>
                        <h2 className="sd-h2" id={`${page.slug}-process`}>From scattered data to one clear decision</h2>
                    </div>
                    <p className="sd-lead tp_fade_anim" data-delay=".3">{page.processIntro.text}</p>
                </div>

                <div className="bap" ref={rootRef}>
                    <div className="bap-stage bap-stage-main" aria-hidden="true">
                        <Note step={active} />
                        <DataStage size="wide" step={active} />
                        <Advice on={active === 3} />
                    </div>
                    <ol className="bap-steps">
                        {page.process.map((step, i) => (
                            <li key={step.title} className={i === active ? 'is-active' : ''} style={{ '--bap-i': i } as React.CSSProperties}>
                                <StepPicture step={i} />
                                <span className="bap-line" aria-hidden="true"><i /></span>
                                <h3 className="sd-h3">
                                    <button type="button" className="bap-jump" onClick={() => goTo(i)} aria-current={i === active ? 'step' : undefined}>{i + 1}. {step.title}</button>
                                    <span className="bap-title">{i + 1}. {step.title}</span>
                                </h3>
                                <p className="sd-text">{step.text}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>
        </section>
    );
};

export default AnalyticsProcess;
