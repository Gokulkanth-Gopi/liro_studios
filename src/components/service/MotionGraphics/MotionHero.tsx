"use client";
/**
 * Motion Graphics hero: the Liro logo builds itself above the timeline that
 * drives it. The timeline is real: drag it to scrub, or pause and play.
 */
import { useId, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { Pause, Play } from 'lucide-react';
import type { ServicePageData } from '@/data/servicePagesData';
import { Crumb, HeroActions } from '../ServiceDetail/ServiceSections';
import { LEAF, LEAF_LINE, MarkDefs, SPINE, STEM } from './LiroMark';

const LENGTH = 7;
/** Each layer: when it moves in, when it has settled, when it leaves (seconds) */
const layers = [
    { name: 'Guides', from: 0, set: 1.3, to: 2.6 },
    { name: 'Stem', from: 0.9, set: 2.2, to: 6.5 },
    { name: 'Leaf', from: 1.9, set: 3, to: 6.5 },
    { name: 'Name', from: 2.7, set: 3.7, to: 6.5 },
    { name: 'Particles', from: 2.3, set: 3.4, to: 3.9 },
];
const anchors = [[0, 23], [18, 23], [130, 137], [252, 168], [584, 23], [547, 255], [298, 350], [126, 590], [236, 725], [533, 859], [212, 856], [0, 622]];
const colours = ['#69c45b', '#78d0e1', '#3f5493', '#349fdb'];
const particles = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2;
    const far = 330 + (i % 3) * 90;
    return { x: Math.cos(a) * far, y: Math.sin(a) * far, r: 9 + (i % 4) * 5, fill: colours[i % 4] };
});

const MotionHero = ({ page }: { page: ServicePageData }) => {
    const root = useRef<HTMLElement>(null);
    const range = useRef<HTMLInputElement>(null);
    const clock = useRef<HTMLSpanElement>(null);
    const tl = useRef<gsap.core.Timeline | null>(null);
    const held = useRef(false); // paused by the visitor, not by scrolling away
    const [playing, setPlaying] = useState(true);
    const id = useId();

    useGSAP(() => {
        const el = root.current;
        if (!el) return;
        const q = gsap.utils.selector(el);
        const t = gsap.timeline({
            repeat: -1,
            paused: true,
            onUpdate: () => {
                const now = t.time();
                el.style.setProperty('--t', String(now / LENGTH));
                if (range.current) range.current.value = String(now);
                if (clock.current) clock.current.textContent = `00:0${Math.floor(now)}:${String(Math.floor((now % 1) * 24)).padStart(2, '0')}`;
            },
        });
        t.fromTo(q('.mg-outline'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut' }, 0)
            .fromTo(q('.mg-anchor'), { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.3, stagger: 0.07, ease: 'back.out(3)' }, 0.1)
            .fromTo(q('.mg-circle'), { opacity: 0, scale: 0.6, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.8, stagger: 0.12, ease: 'power3.out' }, 0.2)
            .fromTo(q('.mg-spine'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.3, ease: 'power3.inOut' }, 0.9)
            .to(q('.mg-guides'), { opacity: 0, duration: 0.6 }, 2)
            .fromTo(q('.mg-leaf'), { scale: 0, rotation: 58, svgOrigin: '118 400' }, { scale: 1, rotation: 0, duration: 1.1, ease: 'elastic.out(1, 0.55)' }, 1.9)
            .fromTo(q('.mg-dot'), { x: 0, y: 0, scale: 0, opacity: 1, transformOrigin: '50% 50%' }, { x: (i: number) => particles[i]!.x, y: (i: number) => particles[i]!.y, scale: 1, duration: 1.1, ease: 'power3.out' }, 2.3)
            .to(q('.mg-dot'), { scale: 0, duration: 0.5, ease: 'power2.in' }, 3.4)
            .fromTo(q('.mg-name-clip'), { attr: { width: 0 } }, { attr: { width: 1300 }, duration: 1, ease: 'power3.inOut' }, 2.7)
            .fromTo(q('.mg-name'), { x: -60 }, { x: 0, duration: 1, ease: 'power3.out' }, 2.7)
            .fromTo(q('.mg-leaf-sway'), { rotation: 0, svgOrigin: '118 400' }, { keyframes: { rotation: [0, -3, 2, 0] }, duration: 1.8, ease: 'sine.inOut' }, 4.2)
            .to(q('.mg-art'), { scale: 0, opacity: 0, transformOrigin: '50% 40%', duration: 0.5, ease: 'back.in(1.6)' }, 6.5);
        tl.current = t;

        if (globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            held.current = true;
            setPlaying(false);
            t.time(4);
            return;
        }
        const io = new IntersectionObserver(([entry]) => {
            if (entry?.isIntersecting && !held.current) t.play();
            else t.pause();
        });
        io.observe(el);
        return () => io.disconnect();
    }, { scope: root });

    const hold = (value: boolean) => {
        held.current = value;
        setPlaying(!value);
        if (value) tl.current?.pause();
        else tl.current?.play();
    };

    return (
        <section className="mg-hero" ref={root}>
            <div className="mg-stage">
                <div className="mg-copy">
                    <Crumb page={page} />
                    <div className="tp_fade_anim" data-delay=".2">
                        <h1 className="sd-h1">{page.overview.title}</h1>
                        <p className="sd-lead">{page.overview.intro}</p>
                    </div>
                    <div className="tp_fade_anim" data-delay=".4"><HeroActions page={page} /></div>
                </div>

                <svg className="mg-canvas" viewBox="-420 -60 1440 1360" role="img" aria-label="The Liro Studios logo building itself: outline, stem, leaf, then the name">
                    <MarkDefs id={id} />
                    <defs>
                        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="-60" y="-60" width="760" height="1000">
                            <path className="mg-spine" d={SPINE} pathLength={1} stroke="#fff" strokeWidth="250" fill="none" />
                        </mask>
                        <clipPath id={`${id}c`}><rect className="mg-name-clip" x="-350" y="940" width="1300" height="358" /></clipPath>
                        <mask id={`${id}w`} maskUnits="userSpaceOnUse" x="-350" y="940" width="1300" height="358">
                            <image href="/assets/img/motion-graphics/wordmark.webp" x="-350" y="940" width="1300" height="358" />
                        </mask>
                    </defs>
                    <g className="mg-guides" fill="none" stroke="currentColor">
                        <g className="mg-circle"><circle cx="18" cy="136" r="113" /></g>
                        <g className="mg-circle"><circle cx="234" cy="622" r="235" /></g>
                        <g className="mg-circle"><circle cx="236" cy="618" r="108" /></g>
                        <g className="mg-circle"><path d="M-200 23H800M-200 860H800M0-60V960M126-60V960" /></g>
                        <path className="mg-outline" d={STEM} pathLength={1} />
                        <path className="mg-outline" d={LEAF_LINE} pathLength={1} />
                        {anchors.map(([x, y]) => <rect className="mg-anchor" key={`${x}-${y}`} x={x! - 9} y={y! - 9} width="18" height="18" />)}
                    </g>
                    <g className="mg-art">
                        {particles.map((p, i) => (
                            // eslint-disable-next-line react/no-array-index-key
                            <circle className="mg-dot" key={i} cx="300" cy="430" r={p.r} fill={p.fill} />
                        ))}
                        <g className="mg-leaf-sway"><path className="mg-leaf" d={LEAF} fill={`url(#${id}l)`} /></g>
                        <g mask={`url(#${id}m)`}><path d={STEM} fill={`url(#${id}s)`} /><path d={STEM} fill={`url(#${id}f)`} /></g>
                        <g clipPath={`url(#${id}c)`}><g className="mg-name"><rect x="-350" y="940" width="1300" height="358" fill="currentColor" mask={`url(#${id}w)`} /></g></g>
                    </g>
                </svg>

                <div className="mg-timeline">
                    <div className="mg-tl-head">
                        <button type="button" onClick={() => hold(playing)} aria-label={playing ? 'Pause the animation' : 'Play the animation'}>{playing ? <Pause /> : <Play />}</button>
                        <span ref={clock} aria-hidden="true">00:00:00</span>
                        <small>Drag the timeline</small>
                    </div>
                    <div className="mg-tl-rows">
                        {layers.map((l) => (
                            <div key={l.name} aria-hidden="true">
                                <span>{l.name}</span>
                                <div>
                                    <i style={{ left: `${(l.from / LENGTH) * 100}%`, width: `${((l.to - l.from) / LENGTH) * 100}%`, '--set': `${((l.set - l.from) / (l.to - l.from)) * 100}%` } as React.CSSProperties} />
                                </div>
                            </div>
                        ))}
                        <div className="mg-tl-scrub">
                            <b aria-hidden="true" />
                            <input
                                ref={range}
                                type="range"
                                min={0}
                                max={LENGTH - 0.01}
                                step={0.01}
                                defaultValue={0}
                                aria-label="Scrub through the logo animation"
                                onPointerDown={() => hold(true)}
                                onInput={(e) => { hold(true); tl.current?.time(Number(e.currentTarget.value)); }}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default MotionHero;
