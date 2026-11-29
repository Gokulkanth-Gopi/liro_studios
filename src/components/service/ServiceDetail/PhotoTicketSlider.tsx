"use client";
/**
 * Full-bleed photo slider with a "ticket" card in the middle (Photography page).
 * On each change the old photo is wiped away right-to-left to reveal the next,
 * while the card flips edge-on and turns back showing the next service.
 */
import { useEffect, useRef, useState } from 'react';
import Image, { StaticImageData } from 'next/image';
import { Camera, Aperture, Sun, Image as ImageIcon, Smartphone, Film, Music2, Heart, Clapperboard, Palette, Scissors, MonitorPlay, Megaphone, Target, Layers, Sparkles } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import studio from '../../../../public/assets/img/home-02/hero/hero-4.jpg';
import reels from '../../../../public/assets/img/home-02/hero/hero-2.jpg';
import edit from '../../../../public/assets/img/home-02/hero/hero-6.jpg';
import campaign from '../../../../public/assets/img/home-02/hero/hero-1.jpg';

interface Slide {
    title: [string, string];
    image: StaticImageData;
    /** where the small card photo crops the background image */
    thumbPos: string;
    rows: [string, string][];
    icons: LucideIcon[];
}

const slides: Slide[] = [
    {
        title: ['Studio', 'Shoots'],
        image: studio,
        thumbPos: '40% 35%',
        rows: [['SHOOT', 'Product & portrait'], ['SETTING', 'Studio lighting'], ['OUTPUT', 'Retouched stills'], ['FOR', 'E-commerce & ads']],
        icons: [Camera, Aperture, Sun, ImageIcon],
    },
    {
        title: ['Social', 'Reels'],
        image: reels,
        thumbPos: '50% 45%',
        rows: [['SHOOT', 'Vertical video'], ['SETTING', 'On location'], ['OUTPUT', 'Reels & shorts'], ['FOR', 'Instagram & YouTube']],
        icons: [Smartphone, Film, Music2, Heart],
    },
    {
        title: ['Post', 'Production'],
        image: edit,
        thumbPos: '55% 55%',
        rows: [['WORK', 'Edit & colour grade'], ['SOUND', 'Mix & music'], ['OUTPUT', 'Every format'], ['FOR', 'Web, social & TV']],
        icons: [Clapperboard, Palette, Scissors, MonitorPlay],
    },
    {
        title: ['Brand', 'Campaigns'],
        image: campaign,
        thumbPos: '35% 40%',
        rows: [['SHOOT', 'Photo & film'], ['PLAN', 'Concept to delivery'], ['OUTPUT', 'Campaign assets'], ['FOR', 'Launches & ads']],
        icons: [Megaphone, Target, Layers, Sparkles],
    },
];

const HOLD_MS = 4200;
const FLIP_MS = 550; // each half of the card flip; the wipe takes 2 × this

type Phase = 'idle' | 'out' | 'in';

const PhotoTicketSlider = () => {
    const n = slides.length;
    const [bg, setBg] = useState(0);            // background currently revealed
    const [leaving, setLeaving] = useState<number | null>(null); // background being wiped away
    const [card, setCard] = useState(0);        // slide shown on the card
    const [phase, setPhase] = useState<Phase>('idle');
    const [paused, setPaused] = useState(false);
    const [reduced, setReduced] = useState(false);
    const [onScreen, setOnScreen] = useState(false);
    const timers = useRef<number[]>([]);
    const sectionRef = useRef<HTMLElement>(null);

    // Only auto-advance while at least half the slider is visible
    useEffect(() => {
        const el = sectionRef.current;
        if (!el) return;
        const io = new IntersectionObserver(([e]) => setOnScreen(Boolean(e?.isIntersecting)), { threshold: 0.5 });
        io.observe(el);
        return () => io.disconnect();
    }, []);

    useEffect(() => {
        if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) setReduced(true);
        const t = timers.current;
        return () => t.forEach(clearTimeout);
    }, []);

    useEffect(() => {
        if (paused || reduced || !onScreen || phase !== 'idle') return;
        const id = window.setTimeout(() => {
            const next = (bg + 1) % n;
            // Background: reveal next underneath, wipe the old one away
            setLeaving(bg);
            setBg(next);
            // Card: turn edge-on, swap content, turn back
            setPhase('out');
            timers.current.push(
                window.setTimeout(() => { setCard(next); setPhase('in'); }, FLIP_MS),
                window.setTimeout(() => { setPhase('idle'); setLeaving(null); }, FLIP_MS * 2),
            );
        }, HOLD_MS);
        return () => clearTimeout(id);
    }, [bg, n, paused, reduced, onScreen, phase]);

    const goTo = (next: number) => {
        if (next === bg || phase !== 'idle') return;
        setLeaving(bg);
        setBg(next);
        setPhase('out');
        timers.current.push(
            window.setTimeout(() => { setCard(next); setPhase('in'); }, FLIP_MS),
            window.setTimeout(() => { setPhase('idle'); setLeaving(null); }, FLIP_MS * 2),
        );
    };

    const s = slides[card]!;
    const title = `${s.title[0]} ${s.title[1]}`;

    return (
        <section
            ref={sectionRef}
            className="pt-slider"
            aria-roledescription="carousel"
            aria-label="Photography and videography services"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >
            {slides.map((sl, i) => (
                <div
                    key={sl.title.join(' ')}
                    className={`pt-bg ${i === bg ? 'is-current' : ''} ${i === leaving ? 'is-leaving' : ''}`}
                    style={{ ['--wipe-ms' as string]: `${FLIP_MS * 2}ms` }}
                    aria-hidden="true"
                >
                    <Image src={sl.image} alt="" className="sd-img-cover" sizes="100vw" priority={i === 0} />
                </div>
            ))}

            <div className="pt-card-wrap">
                <article className={`pt-card pt-${phase}`} style={{ ['--flip-ms' as string]: `${FLIP_MS}ms` }} aria-live="polite" aria-label={title}>
                    <div className="pt-thumb">
                        <Image src={s.image} alt={title} className="sd-img-cover" style={{ objectPosition: s.thumbPos }} sizes="320px" />
                    </div>
                    <h2 className="pt-title">{s.title[0]}<br />{s.title[1]}</h2>
                    <dl className="pt-rows">
                        {s.rows.map(([k, v]) => (
                            <div key={k}>
                                <dt>{k}</dt>
                                <dd>{v}</dd>
                            </div>
                        ))}
                    </dl>
                    <div className="pt-icons" aria-hidden="true">
                        {s.icons.map((Icon, i) => <Icon key={i} />)}
                    </div>
                </article>
            </div>

            <div className="pt-dots" role="tablist" aria-label="Choose a service">
                {slides.map((sl, i) => (
                    <button
                        key={sl.title.join(' ')}
                        type="button"
                        role="tab"
                        aria-selected={i === bg}
                        aria-label={sl.title.join(' ')}
                        className={i === bg ? 'is-active' : ''}
                        style={{ ['--hold-ms' as string]: `${HOLD_MS}ms` }}
                        onClick={() => goTo(i)}
                    >
                        <i className={!paused && onScreen && !reduced ? 'is-running' : ''} />
                    </button>
                ))}
            </div>
        </section>
    );
};

export default PhotoTicketSlider;
