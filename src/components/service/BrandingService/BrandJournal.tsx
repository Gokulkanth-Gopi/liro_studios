"use client";
/**
 * Brand journal: a 3D page-stack carousel. The active identity sits flat in
 * the centre; the rest fold away on both sides like the pages of an open book.
 * Flips on its own, pauses on hover/focus, and can be driven by clicking a
 * page, the arrow buttons, the keyboard or a swipe.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Pause, Play, ArrowUpRight } from 'lucide-react';
import { brandWork } from '@/data/showcaseData';

const FLIP_MS = 3200;
const VISIBLE = 5; // pages shown on each side

const BrandJournal = () => {
    const n = brandWork.length;
    const [active, setActive] = useState(0);
    const [playing, setPlaying] = useState(true);
    const [hovered, setHovered] = useState(false);
    const touchX = useRef<number | null>(null);

    const go = useCallback((i: number) => setActive(((i % n) + n) % n), [n]);
    const next = useCallback(() => go(active + 1), [active, go]);
    const prev = useCallback(() => go(active - 1), [active, go]);

    useEffect(() => {
        if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) setPlaying(false);
    }, []);

    useEffect(() => {
        if (!playing || hovered) return;
        const id = setTimeout(next, FLIP_MS);
        return () => clearTimeout(id);
    }, [playing, hovered, next]);

    const onKey = (e: React.KeyboardEvent) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
    };

    const current = brandWork[active]!;

    return (
        <section className="sd-page bj-section" aria-labelledby="bj-title">
            <div className="sd-container">
                <div
                    className="bj-panel"
                    onMouseEnter={() => setHovered(true)}
                    onMouseLeave={() => setHovered(false)}
                >
                    <div className="bj-head">
                        <h2 className="bj-title" id="bj-title">Brand Journal</h2>
                        <p className="bj-sub">{n} identities we&apos;ve crafted</p>
                    </div>

                    <div
                        className="bj-stage"
                        role="region"
                        aria-roledescription="carousel"
                        aria-label="Brand identities"
                        tabIndex={0}
                        onKeyDown={onKey}
                        onFocus={() => setHovered(true)}
                        onBlur={() => setHovered(false)}
                        onTouchStart={(e) => { touchX.current = e.touches[0]?.clientX ?? null; }}
                        onTouchEnd={(e) => {
                            const start = touchX.current;
                            const end = e.changedTouches[0]?.clientX;
                            touchX.current = null;
                            if (start == null || end == null || Math.abs(end - start) < 40) return;
                            if (end < start) next(); else prev();
                        }}
                    >
                        {brandWork.map((work, i) => {
                            // Signed distance from the active page, wrapped around the loop
                            let d = (i - active + n) % n;
                            if (d > n / 2) d -= n;
                            const abs = Math.abs(d);
                            const hidden = abs > VISIBLE;
                            return (
                                <button
                                    type="button"
                                    key={work.alt}
                                    className={`bj-page ${d === 0 ? 'is-active' : ''}`}
                                    style={{
                                        ['--d' as string]: d,
                                        ['--abs' as string]: abs,
                                        zIndex: 100 - abs,
                                        opacity: hidden ? 0 : 1,
                                        pointerEvents: hidden ? 'none' : undefined,
                                    }}
                                    onClick={() => go(i)}
                                    tabIndex={-1}
                                    aria-hidden={d !== 0}
                                    aria-label={d === 0 ? work.alt : `Show ${work.alt}`}
                                >
                                    <Image src={work.src} alt={d === 0 ? work.alt : ''} className="sd-img-cover" sizes="(max-width: 767px) 240px, 380px" />
                                </button>
                            );
                        })}
                    </div>

                    <div className="bj-caption" aria-live="polite">
                        <b>{current.alt}</b>
                        <span>{current.tags}</span>
                    </div>

                    <div className="bj-controls">
                        <button type="button" onClick={prev} aria-label="Previous identity"><ChevronLeft /></button>
                        <button type="button" onClick={() => setPlaying((v) => !v)} aria-label={playing ? 'Pause' : 'Play'}>
                            {playing ? <Pause /> : <Play />}
                        </button>
                        <button type="button" onClick={next} aria-label="Next identity"><ChevronRight /></button>
                        <Link href="/contact" className="bj-cta" aria-label="Start your brand with Liro Studios">
                            Start your brand <ArrowUpRight />
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default BrandJournal;
