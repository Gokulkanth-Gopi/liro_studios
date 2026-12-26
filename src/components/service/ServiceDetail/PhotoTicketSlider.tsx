"use client";
/**
 * Full-bleed photo slider with a "ticket" card in the middle (Photography page).
 * On each change the old photo is wiped away right-to-left to reveal the next,
 * while the card flips edge-on and turns back showing the next service.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import Image, { StaticImageData } from 'next/image';
import { Camera, Aperture, Sun, Image as ImageIcon, Smartphone, Film, Music2, Heart, Clapperboard, Palette, Scissors, MonitorPlay, User, Users, Mic, PartyPopper } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import product from '../../../../public/assets/img/photography/product.webp';
import film from '../../../../public/assets/img/photography/film.webp';
import portrait from '../../../../public/assets/img/photography/portrait.webp';
import event from '../../../../public/assets/img/photography/event.webp';
import reel from '../../../../public/assets/img/photography/reel.webp';
import edit from '../../../../public/assets/img/photography/edit.webp';

interface Slide {
    title: [string, string];
    image: StaticImageData;
    rows: [string, string][];
    icons: LucideIcon[];
}

/* Same order as the offerings in servicePagesData.ts */
const slides: Slide[] = [
    {
        title: ['Product', 'Photos'],
        image: product,
        rows: [['SHOOT', 'Stills & close-ups'], ['SETTING', 'Tabletop or studio'], ['OUTPUT', 'Retouched images'], ['FOR', 'E-commerce & ads']],
        icons: [Camera, Aperture, Sun, ImageIcon],
    },
    {
        title: ['Brand', 'Films'],
        image: film,
        rows: [['SHOOT', 'Interviews & scenes'], ['SETTING', 'On location'], ['OUTPUT', 'Edited brand film'], ['FOR', 'Website & launches']],
        icons: [Film, Mic, Clapperboard, MonitorPlay],
    },
    {
        title: ['Team', 'Headshots'],
        image: portrait,
        rows: [['SHOOT', 'Portraits'], ['SETTING', 'Your office or studio'], ['OUTPUT', 'Matching set'], ['FOR', 'Website & LinkedIn']],
        icons: [User, Users, Camera, Sun],
    },
    {
        title: ['Event', 'Coverage'],
        image: event,
        rows: [['SHOOT', 'Photo & video'], ['SETTING', 'At the venue'], ['OUTPUT', 'Album & highlights'], ['FOR', 'Launches & functions']],
        icons: [PartyPopper, Users, Camera, Film],
    },
    {
        title: ['Social', 'Reels'],
        image: reel,
        rows: [['SHOOT', 'Vertical video'], ['SETTING', 'On location'], ['OUTPUT', 'Reels & shorts'], ['FOR', 'Instagram & YouTube']],
        icons: [Smartphone, Film, Music2, Heart],
    },
    {
        title: ['Post', 'Production'],
        image: edit,
        rows: [['WORK', 'Edit & colour grade'], ['SOUND', 'Mix & music'], ['OUTPUT', 'Every format'], ['FOR', 'Web, social & TV']],
        icons: [Clapperboard, Palette, Scissors, MonitorPlay],
    },
];

const HOLD_MS = 3200;
const FLIP_MS = 450; // each half of the card flip; the wipe takes 2 × this

type Phase = 'idle' | 'out' | 'in';

const PhotoTicketSlider = ({ offerings }: { offerings: { title: string; text: string }[] }) => {
    const n = slides.length;
    const [bg, setBg] = useState(0);            // background currently revealed
    const [leaving, setLeaving] = useState<number | null>(null); // background being wiped away
    const [card, setCard] = useState(0);        // slide shown on the card
    const [phase, setPhase] = useState<Phase>('idle');
    const [paused, setPaused] = useState(false);
    const [picked, setPicked] = useState(false); // stops auto-play once the visitor chooses
    const [reduced, setReduced] = useState(false);
    const timers = useRef<number[]>([]);

    useEffect(() => {
        if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) setReduced(true);
        const t = timers.current;
        return () => t.forEach(clearTimeout);
    }, []);

    const show = useCallback((next: number) => {
        if (reduced) {
            setBg(next);
            setCard(next);
            return;
        }
        // Background: reveal next underneath, wipe the old one away
        setLeaving(bg);
        setBg(next);
        // Card: turn edge-on, swap content, turn back
        setPhase('out');
        timers.current.push(
            window.setTimeout(() => { setCard(next); setPhase('in'); }, FLIP_MS),
            window.setTimeout(() => { setPhase('idle'); setLeaving(null); }, FLIP_MS * 2),
        );
    }, [bg, reduced]);

    useEffect(() => {
        if (paused || picked || reduced || phase !== 'idle') return;
        const id = window.setTimeout(() => show((bg + 1) % n), HOLD_MS);
        return () => clearTimeout(id);
    }, [bg, n, paused, picked, reduced, phase, show]);

    const pick = (i: number) => {
        setPicked(true);
        if (i !== bg && phase === 'idle') show(i);
    };

    const s = slides[card]!;
    const title = `${s.title[0]} ${s.title[1]}`;

    return (
        <>
        <section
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

            {leaving !== null && <div className="pt-flash" aria-hidden="true" />}

            <div className="pt-card-wrap">
                <article className={`pt-card pt-${phase}`} style={{ ['--flip-ms' as string]: `${FLIP_MS}ms` }} aria-live={picked ? 'polite' : 'off'} aria-label={title}>
                    <div className="pt-thumb">
                        <Image src={s.image} alt={title} className="sd-img-cover" sizes="320px" />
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
        </section>

        <div className="sd-container">
            <ul className="pt-picker">
                {offerings.slice(0, n).map((o, i) => (
                    <li key={o.title}>
                        <button type="button" className={i === bg ? 'is-active' : ''} aria-pressed={i === bg} onClick={() => pick(i)}>
                            <span className="pt-picker-thumb">
                                <Image src={slides[i]!.image} alt="" className="sd-img-cover" sizes="(max-width: 767px) 110px, 220px" />
                                {i === bg && !picked && !reduced && <i key={bg} style={{ animationDuration: `${HOLD_MS + FLIP_MS * 2}ms`, animationPlayState: paused ? 'paused' : 'running' }} />}
                            </span>
                            <span>
                                <b>{o.title}</b>
                                <span className="pt-picker-text">{o.text}</span>
                            </span>
                        </button>
                    </li>
                ))}
            </ul>
        </div>
        </>
    );
};

export default PhotoTicketSlider;
