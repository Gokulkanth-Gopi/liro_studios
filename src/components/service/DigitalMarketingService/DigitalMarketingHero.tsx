"use client";
/**
 * Digital Marketing hero: one campaign, every placement. Picking a client
 * recolours the whole panel and swaps the search result, the social ad and the
 * follow-up email together. The placements are examples in our clients' brands.
 */
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { ArrowUpRight, Heart, Mail, MessageCircle, Search, Send } from 'lucide-react';
import vedhus from '../../../../public/assets/img/client-projects/vedhus-organic.webp';
import nextgen from '../../../../public/assets/img/client-projects/nextgen-robotics.webp';
import petz from '../../../../public/assets/img/client-projects/i-lov-petz.webp';
import decors from '../../../../public/assets/img/client-projects/sd-decors.webp';

const campaigns = [
    { name: "Vedhu's Organic", short: 'VO', image: vedhus, panel: '#2f4317', accent: '#4b6b1f', query: 'herbal hair oil', result: 'Herbal hair oil and handmade soap', ad: 'Hair care, the natural way', cta: 'Shop now', mail: 'Your order is on its way', body: 'Here is how to use your oil for the best results.' },
    { name: 'NextGen Robotics', short: 'NG', image: nextgen, panel: '#064048', accent: '#0b6a75', query: 'robotics classes', result: 'Robotics classes for young makers', ad: 'Build your first robot', cta: 'Book a class', mail: 'Your seat is saved', body: 'Here is what to bring to your first class.' },
    { name: 'I Lov Petz', short: 'LP', image: petz, panel: '#a34100', accent: '#a34100', query: 'pet spa near me', result: 'Find a pet spa close to you', ad: 'Even pets deserve spa days', cta: 'Find a spa', mail: 'Time for the next spa day?', body: 'Book again in two taps, same place, same groomer.' },
    { name: 'SD Decors & Events', short: 'SD', image: decors, panel: '#0b3a2b', accent: '#14624a', query: 'event decorators', result: 'Stage and table decor for your event', ad: 'A setting they will remember', cta: 'See designs', mail: 'Three ideas for your venue', body: 'Reply with your favourite and we will plan a call.' },
];

const HOLD_MS = 5500;

const DigitalMarketingHero = () => {
    const root = useRef<HTMLElement>(null);
    const [active, setActive] = useState(0);
    const [auto, setAuto] = useState(true);
    const c = campaigns[active]!;

    // Moves through the clients while on screen, until the visitor picks one
    useEffect(() => {
        const el = root.current;
        if (!el || !auto || globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        let timer: ReturnType<typeof setInterval> | undefined;
        const io = new IntersectionObserver(([entry]) => {
            clearInterval(timer);
            if (entry?.isIntersecting) timer = setInterval(() => setActive((a) => (a + 1) % campaigns.length), HOLD_MS);
        }, { threshold: 0.3 });
        io.observe(el);
        return () => { clearInterval(timer); io.disconnect(); };
    }, [auto]);

    return (
        <section className="mk-hero" ref={root} aria-labelledby="mk-hero-title">
            <div className="mk-panel" style={{ '--panel': c.panel, '--accent': c.accent } as React.CSSProperties}>
                <div className="mk-copy">
                    <div className="tp_fade_anim" data-delay=".2">
                        <h1 id="mk-hero-title">Marketing that works as one</h1>
                        <p>Search, ads, landing pages and email, planned together so every rupee pushes in the same direction.</p>
                    </div>
                    <div className="sd-actions tp_fade_anim" data-delay=".35">
                        <Link className="sd-btn mk-hero-btn" href="/contact" aria-label="Book a free digital marketing strategy call">Book a Strategy Call <ArrowUpRight /></Link>
                        <a
                            className="sd-btn mk-hero-link"
                            href="#calculator"
                            onClick={(e) => {
                                // The page uses ScrollSmoother, so native anchor jumps don't work
                                const smoother = ScrollSmoother.get();
                                if (!smoother) return;
                                e.preventDefault();
                                smoother.scrollTo('#calculator', true, 'top 60px');
                            }}
                        >
                            Plan your budget
                        </a>
                    </div>
                    <div className="mk-brands" role="group" aria-label="See an example campaign for a client">
                        {campaigns.map((b, i) => (
                            <button key={b.name} type="button" aria-pressed={i === active} onClick={() => { setAuto(false); setActive(i); }}>{b.name}</button>
                        ))}
                    </div>
                </div>

                <div className="mk-places" aria-hidden="true">
                    <div className="mk-place mk-p-search">
                        <div className="mk-search-bar"><Search /><span key={c.query} style={{ '--n': c.query.length } as React.CSSProperties}>{c.query}</span></div>
                        <div className="mk-p-swap" key={c.name}>
                            <small>{c.name}</small>
                            <b>{c.result}</b>
                            <i /><i />
                        </div>
                    </div>

                    <div className="mk-p-phone">
                        <div>
                            <div className="mk-ad-head">
                                <span className="mk-avatar">{c.short}</span>
                                <span><b>{c.name}</b><small>Sponsored</small></span>
                            </div>
                            <div className="mk-p-shot">
                                {campaigns.map((b, i) => (
                                    <Image key={b.name} src={b.image} alt="" className={`sd-img-cover ${i === active ? 'is-on' : ''}`} priority={i === 0} sizes="320px" />
                                ))}
                            </div>
                            <div className="mk-p-cta">{c.cta}<ArrowUpRight /></div>
                            <div className="mk-p-icons"><Heart /><MessageCircle /><Send /></div>
                            <b className="mk-p-line" key={c.ad}>{c.ad}</b>
                        </div>
                    </div>

                    <div className="mk-place mk-p-mail">
                        <div className="mk-p-swap" key={c.name}>
                            <span className="mk-p-from"><Mail /> {c.name}</span>
                            <b>{c.mail}</b>
                            <p>{c.body}</p>
                        </div>
                    </div>
                </div>
            </div>
            <p className="mk-note mk-hero-note">Example placements, made with our clients&apos; brands.</p>
        </section>
    );
};

export default DigitalMarketingHero;
