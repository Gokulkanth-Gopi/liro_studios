"use client";
/**
 * Phone showcase: centred headline, then a continuously drifting row of client
 * work that glides behind a phone mock-up. The phone shows whichever post is
 * passing behind it, like a social feed. Used as the Digital Marketing hero and
 * as a section on other service pages.
 */
import { useEffect, useId, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Heart, MessageCircle, Send, Search, Home, PlusSquare, User } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ShowcasePost } from '@/data/showcaseData';

export interface ShowcaseBadge {
    icon: LucideIcon;
    title: string;
    sub: string;
}

interface PhoneShowcaseProps {
    /** "hero" renders an h1 with room for the fixed header; "section" an h2 */
    variant?: 'hero' | 'section';
    eyebrow: string;
    title: React.ReactNode;
    lead: string;
    cta: { label: string; href: string; ariaLabel?: string };
    badges: [ShowcaseBadge, ShowcaseBadge];
    posts: ShowcasePost[];
    className?: string;
}

const SPEED = 38; // px per second

const PhoneShowcase = ({ variant = 'section', eyebrow, title, lead, cta, badges, posts, className = '' }: PhoneShowcaseProps) => {
    const n = posts.length;
    const titleId = useId();
    const trackRef = useRef<HTMLDivElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);
    const [activeIndex, setActiveIndex] = useState(0);

    // Continuous drift: the track glides left at a steady pace and eases to a
    // stop while hovered. The phone shows whichever card is behind it.
    useEffect(() => {
        const track = trackRef.current;
        const stage = stageRef.current;
        if (!track || !stage) return;

        const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        let offset = 0;
        let speed = reduced ? 0 : SPEED;
        let target = speed;
        let last = performance.now();
        let frame = 0;
        let current = -1;

        const measure = () => {
            const first = track.children[0] as HTMLElement | undefined;
            const second = track.children[1] as HTMLElement | undefined;
            if (!first || !second) return { step: 1, card: 0 };
            return { step: second.offsetLeft - first.offsetLeft, card: first.offsetWidth };
        };
        let { step, card } = measure();
        const onResize = () => ({ step, card } = measure());

        // Only animate while the section is on screen
        let visible = true;
        const io = new IntersectionObserver(([entry]) => {
            const was = visible;
            visible = Boolean(entry?.isIntersecting);
            if (visible && !was) {
                last = performance.now();
                frame = requestAnimationFrame(tick);
            }
        });
        io.observe(stage);

        const tick = (now: number) => {
            if (!visible) return;
            const dt = Math.min(0.1, (now - last) / 1000);
            last = now;
            speed += (target - speed) * Math.min(1, dt * 3);
            offset = (offset + speed * dt) % (step * n);
            // Start from the middle copy so there are always cards on both sides
            track.style.transform = `translate3d(${-card / 2 - n * step - offset}px, -50%, 0)`;
            const idx = Math.floor((offset + step / 2) / step) % n;
            if (idx !== current) {
                current = idx;
                setActiveIndex(idx);
            }
            frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);

        const slow = () => { target = 0; };
        const resume = () => { target = reduced ? 0 : SPEED; };
        const onVisibility = () => { last = performance.now(); };
        stage.addEventListener('pointerenter', slow);
        stage.addEventListener('pointerleave', resume);
        document.addEventListener('visibilitychange', onVisibility);
        window.addEventListener('resize', onResize);
        return () => {
            cancelAnimationFrame(frame);
            io.disconnect();
            stage.removeEventListener('pointerenter', slow);
            stage.removeEventListener('pointerleave', resume);
            document.removeEventListener('visibilitychange', onVisibility);
            window.removeEventListener('resize', onResize);
        };
    }, [n]);

    const active = posts[activeIndex] ?? posts[0]!;
    const looped = [...posts, ...posts, ...posts];
    const Heading = variant === 'hero' ? 'h1' : 'h2';
    const [b1, b2] = badges;

    return (
        <section className={`sd-page dm-hero ${variant === 'section' ? 'dm-hero-section' : ''} ${className}`} aria-labelledby={titleId}>
            <div className="sd-container dm-hero-head">
                <div className="tp_fade_anim" data-delay=".2">
                    <span className="sd-pill">{eyebrow}</span>
                    <Heading className="sd-h1" id={titleId}>{title}</Heading>
                    <p className="sd-lead">{lead}</p>
                </div>
                <div className="sd-actions tp_fade_anim" data-delay=".4">
                    <Link className="sd-btn sd-btn-primary" href={cta.href} aria-label={cta.ariaLabel ?? cta.label}>
                        {cta.label} <ArrowUpRight />
                    </Link>
                </div>
            </div>

            <div className="dm-stage" ref={stageRef} aria-label="Recent client work">
                <div className="dm-track" ref={trackRef}>
                    {looped.map((p, i) => (
                        // eslint-disable-next-line react/no-array-index-key
                        <div className="dm-card" key={i} aria-hidden={i < n || i >= 2 * n}>
                            <Image src={p.src} alt={i >= n && i < 2 * n ? p.alt : ''} className="sd-img-cover" sizes="240px" />
                        </div>
                    ))}
                </div>

                <div className="dm-phone" aria-hidden="true">
                    <div className="dm-phone-screen">
                        {posts.map((p, i) => (
                            <Image
                                // eslint-disable-next-line react/no-array-index-key
                                key={i}
                                src={p.src}
                                alt=""
                                className={`sd-img-cover dm-phone-shot ${i === activeIndex ? 'is-active' : ''}`}
                                sizes="260px"
                            />
                        ))}
                        <div className="dm-phone-ui">
                            <div className="dm-phone-tabs"><span>Following</span> | <b>For You</b></div>
                            <div className="dm-phone-side">
                                <span><Heart /></span>
                                <span><MessageCircle /></span>
                                <span><Send /></span>
                            </div>
                            <div className="dm-phone-caption">
                                <b>@liro.studios</b>
                                <span>{active.tags}</span>
                            </div>
                            <div className="dm-phone-nav">
                                <Home /><Search /><PlusSquare /><Heart /><User />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="dm-badge dm-badge-1" aria-hidden="true">
                    <span className="dm-badge-icon"><b1.icon /></span>
                    <span><b>{b1.title}</b><small>{b1.sub}</small></span>
                </div>
                <div className="dm-badge dm-badge-2" aria-hidden="true">
                    <span className="dm-badge-icon"><b2.icon /></span>
                    <span><b>{b2.title}</b><small>{b2.sub}</small></span>
                </div>
            </div>
        </section>
    );
};

export default PhoneShowcase;
