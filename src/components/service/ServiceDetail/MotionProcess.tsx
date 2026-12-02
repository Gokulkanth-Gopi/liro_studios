"use client";
/**
 * Motion Graphics process: each step gets its own stretch of scroll, and a
 * video panel plays the matching segment of Liro's own motion work.
 * Desktop: the video column is pinned while the steps scroll past.
 * Mobile: steps stack, each with its own short clip that plays in view.
 */
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ServicePageData } from '@/data/servicePagesData';

gsap.registerPlugin(ScrollTrigger);

/** Video segment shown for each process step (seconds).
 *  The *-web.mp4 files are 720p, silent, fast-start copies (~1.6 MB total
 *  instead of 12 MB) with frequent keyframes so segment seeks are instant. */
const CLIPS = [
    { src: '/assets/videos/lirologo-web.mp4', start: 0, end: 2.8, label: 'Ideas and references' },
    { src: '/assets/videos/lirologo-web.mp4', start: 2.8, end: 7.0, label: 'Elements composed into the frame' },
    { src: '/assets/videos/liro-web.mp4', start: 0, end: 3.2, label: 'Logo animated into motion' },
    { src: '/assets/videos/liro-web.mp4', start: 3.2, end: 8.0, label: 'Delivered across every format' },
];

/** The segment-end listener currently attached to each video. */
const segmentStops = new WeakMap<HTMLVideoElement, () => void>();

/** Plays [start, end) of a video, then holds on the last frame. */
function playSegment(video: HTMLVideoElement, start: number, end: number) {
    const previous = segmentStops.get(video);
    if (previous) video.removeEventListener('timeupdate', previous);
    const onTime = () => {
        if (video.currentTime >= end - 0.05) {
            video.pause();
            video.removeEventListener('timeupdate', onTime);
        }
    };
    segmentStops.set(video, onTime);
    video.addEventListener('timeupdate', onTime);
    try {
        video.currentTime = start;
    } catch {
        /* not loaded yet; play() below starts from 0 */
    }
    video.play().catch(() => { /* autoplay blocked: first frame stays visible */ });
}

const MotionProcess = ({ page }: { page: ServicePageData }) => {
    const sectionRef = useRef<HTMLElement>(null);
    const mediaRef = useRef<HTMLDivElement>(null);
    const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
    const [active, setActive] = useState(0);
    const steps = page.process.slice(0, CLIPS.length);

    // Desktop: pin the video column through the steps; activate the step in view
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

    // Desktop: play the active step's segment on the shared players
    useEffect(() => {
        const clip = CLIPS[active];
        if (!clip || !globalThis.matchMedia?.('(min-width: 992px)').matches) return;
        Object.entries(videoRefs.current).forEach(([src, v]) => {
            if (!v) return;
            if (src === clip.src) playSegment(v, clip.start, clip.end);
            else v.pause();
        });
    }, [active]);

    // Mobile: each step's own clip plays while it is on screen
    useEffect(() => {
        const section = sectionRef.current;
        if (!section || globalThis.matchMedia?.('(min-width: 992px)').matches) return;
        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) => {
                    const v = e.target as HTMLVideoElement;
                    const i = Number(v.dataset.step);
                    const clip = CLIPS[i];
                    if (!clip) return;
                    if (e.isIntersecting) playSegment(v, clip.start, clip.end);
                    else v.pause();
                });
            },
            { threshold: 0.6 },
        );
        section.querySelectorAll<HTMLVideoElement>('.mp-step-video').forEach((v) => io.observe(v));
        return () => io.disconnect();
    }, []);

    const sources = Array.from(new Set(CLIPS.map((c) => c.src)));
    const activeSrc = CLIPS[active]?.src;

    return (
        <section className="sd-section mp-section" id="process" ref={sectionRef} aria-labelledby={`${page.slug}-process`}>
            <div className="sd-container">
                <div className="sd-head">
                    <div className="tp_fade_anim">
                        <span className="sd-eyebrow">How we work</span>
                        <h2 className="sd-h2" id={`${page.slug}-process`}>Our {page.name.toLowerCase()} process</h2>
                    </div>
                    <p className="sd-lead tp_fade_anim" data-delay=".3">{page.processIntro.text}</p>
                </div>

                <div className="mp-grid">
                    <ol className="mp-steps">
                        {steps.map((step, i) => (
                            <li key={step.title} className={`mp-step ${i === active ? 'is-active' : ''}`}>
                                <span className="sd-step-num">Step {String(i + 1).padStart(2, '0')}</span>
                                <h3 className="sd-h3">{step.title}</h3>
                                <p className="sd-text">{step.text}</p>
                                <video
                                    className="mp-step-video"
                                    data-step={i}
                                    src={`${CLIPS[i]!.src}#t=${CLIPS[i]!.start}`}
                                    muted
                                    playsInline
                                    preload="metadata"
                                    aria-label={CLIPS[i]!.label}
                                />
                            </li>
                        ))}
                    </ol>

                    <div className="mp-media" ref={mediaRef}>
                        <div className="mp-frame">
                            {sources.map((src) => (
                                <video
                                    key={src}
                                    ref={(el) => { videoRefs.current[src] = el; }}
                                    className={`mp-video ${src === activeSrc ? 'is-visible' : ''}`}
                                    src={src}
                                    muted
                                    playsInline
                                    preload="metadata"
                                    aria-hidden={src !== activeSrc}
                                />
                            ))}
                            <div className="mp-caption" aria-live="polite">
                                <span>Step {String(active + 1).padStart(2, '0')}</span>
                                {CLIPS[active]?.label}
                            </div>
                        </div>
                        <div className="mp-progress" aria-hidden="true">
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
