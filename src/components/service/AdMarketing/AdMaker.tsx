"use client";
/**
 * Ad Marketing hero: type a business name and see it as a real ad in four
 * places at once. The sample business changes by itself until the visitor
 * takes over or pauses it.
 */
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronUp, Heart, MessageCircle, Pause, Play, Search, Send } from 'lucide-react';
import type { ServicePageData } from '@/data/servicePagesData';
import { Crumb, HeroActions } from '../ServiceDetail/ServiceSections';
import { samples } from './samples';

const TURN = 4500;

const AdMaker = ({ page }: { page: ServicePageData }) => {
    const root = useRef<HTMLElement>(null);
    const [typed, setTyped] = useState('');
    const [at, setAt] = useState(0);
    const [playing, setPlaying] = useState(true);
    // Photos are fetched one turn ahead, so a change never shows an empty frame
    const [ready, setReady] = useState(1);

    useEffect(() => {
        if (globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false);
    }, []);

    useEffect(() => {
        const el = root.current;
        if (!playing || !el) return;
        let timer: ReturnType<typeof setInterval> | undefined;
        const io = new IntersectionObserver(([entry]) => {
            clearInterval(timer);
            if (entry?.isIntersecting) {
                setReady((n) => Math.max(n, 2));
                timer = setInterval(() => {
                    setAt((i) => {
                        const next = (i + 1) % samples.length;
                        setReady((n) => Math.min(samples.length, Math.max(n, next + 2)));
                        return next;
                    });
                }, TURN);
            }
        });
        io.observe(el);
        return () => {
            clearInterval(timer);
            io.disconnect();
        };
    }, [playing]);

    const choose = (i: number) => {
        setPlaying(false);
        setReady(samples.length);
        setAt(i);
    };

    const ad = samples[at]!;
    const name = typed.trim() || 'Your Business';
    const site = `www.${name.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, '') || 'yourbusiness'}.com`;
    const initial = [...name][0]!.toUpperCase();

    const photo = (shape: 'square' | 'tall' | 'wide', sizes: string) => (
        <div className="am-photo">
            {samples.slice(0, ready).map((s, i) => (
                <Image key={s.label} src={s.photo} alt="" fill sizes={sizes} loading={i ? 'lazy' : 'eager'} className={i === at ? 'is-on' : undefined} style={{ objectPosition: s[shape] }} />
            ))}
        </div>
    );

    return (
        <section className="am-hero" ref={root}>
            <div className="am-panel" style={{ '--ad': ad.colour } as React.CSSProperties}>
                <div className="am-copy">
                    <Crumb page={page} />
                    <div className="tp_fade_anim" data-delay=".2">
                        <h1 className="sd-h1">{page.overview.title}</h1>
                        <p className="sd-lead">{page.overview.intro}</p>
                    </div>
                    <div className="am-try tp_fade_anim" data-delay=".3">
                        <label htmlFor="am-name">See your business as an ad</label>
                        <input
                            id="am-name"
                            type="text"
                            maxLength={22}
                            placeholder="Type your business name"
                            autoComplete="organization"
                            value={typed}
                            onFocus={() => setPlaying(false)}
                            onChange={(e) => setTyped(e.target.value)}
                        />
                        <div className="am-kinds" role="group" aria-label="Kind of business">
                            {samples.map((s, i) => (
                                <button key={s.label} type="button" aria-pressed={i === at} onClick={() => choose(i)}>{s.label}</button>
                            ))}
                            <button type="button" className="am-pause" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause the changing ads' : 'Play the changing ads'}>
                                {playing ? <Pause /> : <Play />}
                            </button>
                        </div>
                    </div>
                    <HeroActions page={page} />
                </div>

                <div className="am-wall" role="img" aria-label={`The same ad for ${name} shown as an Instagram post, a story, a Google Search result and a website banner`}>
                    <figure className="am-feed">
                        <div className="am-card">
                            <div className="am-by"><b>{initial}</b><p><strong>{name}</strong><span>Sponsored</span></p></div>
                            {photo('square', '(max-width: 991px) 60vw, 340px')}
                            <div className="am-cta"><span>{ad.button}</span><i>›</i></div>
                            <div className="am-acts"><Heart /><MessageCircle /><Send /></div>
                            <p className="am-cap"><strong>{name}</strong> {ad.headline}</p>
                        </div>
                        <figcaption>Instagram post</figcaption>
                    </figure>
                    <figure className="am-story">
                        <div className="am-card">
                            {photo('tall', '(max-width: 991px) 40vw, 260px')}
                            <span className="am-bar" />
                            <div className="am-by"><b>{initial}</b><p><strong>{name}</strong><span>Sponsored</span></p></div>
                            <div className="am-story-foot"><strong>{ad.headline}</strong><ChevronUp /><em>{ad.button}</em></div>
                        </div>
                        <figcaption>Story</figcaption>
                    </figure>
                    <figure className="am-search">
                        <div className="am-card">
                            <div className="am-query"><Search /><span key={ad.search}>{ad.search}</span></div>
                            <small>Sponsored</small>
                            <div className="am-by"><b>{initial}</b><p><strong>{name}</strong><span>{site}</span></p></div>
                            <strong className="am-link">{ad.headline}</strong>
                            <p>{ad.text}</p>
                        </div>
                        <figcaption>Google Search</figcaption>
                    </figure>
                    <figure className="am-banner">
                        <div className="am-card">
                            {photo('wide', '(max-width: 991px) 40vw, 260px')}
                            <p><strong>{ad.headline}</strong><span>{name}</span></p>
                            <em>{ad.button}</em>
                        </div>
                        <figcaption>Website banner</figcaption>
                    </figure>
                </div>
            </div>
        </section>
    );
};

export default AdMaker;
