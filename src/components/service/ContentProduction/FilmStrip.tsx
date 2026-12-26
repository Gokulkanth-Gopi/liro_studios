"use client";
/**
 * The six services as frames on a film strip.
 * Desktop: the section holds still while scrolling pulls the strip sideways.
 * Tablet and phone: the strip is swiped by hand.
 */
import { useRef } from 'react';
import Image, { StaticImageData } from 'next/image';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import video from '../../../../public/assets/img/content-production/video.webp';
import copywriting from '../../../../public/assets/img/content-production/copywriting.webp';
import social from '../../../../public/assets/img/content-production/social.webp';
import design from '../../../../public/assets/img/content-production/design.webp';
import strategy from '../../../../public/assets/img/content-production/strategy.webp';
import repurposing from '../../../../public/assets/img/content-production/repurposing.webp';

// Same order as the offerings in servicePagesData.ts
const images: { src: StaticImageData; alt: string }[] = [
    { src: video, alt: 'Cinema camera filming the 3D Liro logo, seen on its monitor' },
    { src: copywriting, alt: 'Writing desk with an open notebook, a laptop and a small Liro logo' },
    { src: social, alt: 'Phone on a small tripod recording a vertical reel of the Liro logo' },
    { src: design, alt: 'Stickers, cards, a box and a bag printed with the Liro logo, beside colour swatches' },
    { src: strategy, alt: 'Planning wall with shoot photos pinned in a calendar grid' },
    { src: repurposing, alt: 'The same logo photo printed in many different sizes' },
];

const FilmStrip = ({ head, items }: { head: React.ReactNode; items: { title: string; text: string }[] }) => {
    const pinRef = useRef<HTMLDivElement>(null);
    const viewRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<HTMLOListElement>(null);

    useGSAP(() => {
        const pin = pinRef.current;
        const view = viewRef.current;
        const track = trackRef.current;
        if (!pin || !view || !track) return;
        // Scrolled by hand, the strip needs a tab stop so the arrow keys work. Driven by the page, it does not.
        view.tabIndex = 0;
        const mm = gsap.matchMedia();
        mm.add('(min-width: 992px) and (prefers-reduced-motion: no-preference)', () => {
            const distance = () => Math.max(0, track.scrollWidth - view.clientWidth);
            view.classList.add('is-driven');
            view.removeAttribute('tabindex');
            const tween = gsap.to(track, { x: () => -distance(), ease: 'none', paused: true });
            const trigger = ScrollTrigger.create({ trigger: pin, start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: true, animation: tween, invalidateOnRefresh: true });
            return () => { trigger.kill(); view.classList.remove('is-driven'); view.tabIndex = 0; };
        });
        return () => mm.revert();
    }, { scope: pinRef });

    return (
        <div className="cp-reel" ref={pinRef}>
            <div className="sd-container">{head}</div>
            <div className="cp-strip-view" ref={viewRef} role="group" aria-label="Our content services">
                <ol className="cp-strip" ref={trackRef}>
                    {items.map((o, i) => (
                        <li key={o.title}>
                            <div className="cp-cell">
                                {images[i] && <Image src={images[i].src} alt={images[i].alt} className="sd-img-cover" sizes="(max-width: 991px) 82vw, 640px" />}
                            </div>
                            <h3 className="sd-h3">{o.title}</h3>
                            <p className="sd-text">{o.text}</p>
                        </li>
                    ))}
                </ol>
            </div>
        </div>
    );
};

export default FilmStrip;
