"use client";
/**
 * Pages of this website in a tilted browser and phone. Each page first shows as
 * its wireframe (captured from the same page), then a line sweeps across and
 * leaves the finished site behind it.
 */
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LockKeyhole } from 'lucide-react';
import home from '../../../../public/assets/img/web-design/home.webp';
import homeWire from '../../../../public/assets/img/web-design/home-wire.webp';
import homePhone from '../../../../public/assets/img/web-design/m-home.webp';
import homePhoneWire from '../../../../public/assets/img/web-design/m-home-wire.webp';
import digital from '../../../../public/assets/img/web-design/digital.webp';
import digitalWire from '../../../../public/assets/img/web-design/digital-wire.webp';
import digitalPhone from '../../../../public/assets/img/web-design/m-digital.webp';
import digitalPhoneWire from '../../../../public/assets/img/web-design/m-digital-wire.webp';
import content from '../../../../public/assets/img/web-design/content.webp';
import contentWire from '../../../../public/assets/img/web-design/content-wire.webp';
import contentPhone from '../../../../public/assets/img/web-design/m-content.webp';
import contentPhoneWire from '../../../../public/assets/img/web-design/m-content-wire.webp';
import social from '../../../../public/assets/img/web-design/social.webp';
import socialWire from '../../../../public/assets/img/web-design/social-wire.webp';
import socialPhone from '../../../../public/assets/img/web-design/m-social.webp';
import socialPhoneWire from '../../../../public/assets/img/web-design/m-social-wire.webp';

const pages = [
    { tab: 'Home', path: '', live: home, wire: homeWire, phone: homePhone, phoneWire: homePhoneWire, alt: 'Liro Studios home page with its 3D studio scene' },
    { tab: 'Digital', path: '/services/digital-marketing', live: digital, wire: digitalWire, phone: digitalPhone, phoneWire: digitalPhoneWire, alt: 'Liro Studios digital marketing page in the light theme' },
    { tab: 'Content', path: '/services/content-production', live: content, wire: contentWire, phone: contentPhone, phoneWire: contentPhoneWire, alt: 'Liro Studios content production page' },
    { tab: 'Social', path: '/services/social-media-marketing', live: social, wire: socialWire, phone: socialPhone, phoneWire: socialPhoneWire, alt: 'Liro Studios social media marketing page' },
];

const HOLD_MS = 6000;

const SiteWindow = () => {
    const root = useRef<HTMLDivElement>(null);
    const [active, setActive] = useState(0);
    const [auto, setAuto] = useState(true);

    // Moves through the pages while on screen, until the visitor picks a tab
    useEffect(() => {
        const el = root.current;
        if (!el || !auto || globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        let timer: ReturnType<typeof setInterval> | undefined;
        const io = new IntersectionObserver(([entry]) => {
            clearInterval(timer);
            if (entry?.isIntersecting) timer = setInterval(() => setActive((a) => (a + 1) % pages.length), HOLD_MS);
        }, { threshold: 0.3 });
        io.observe(el);
        return () => { clearInterval(timer); io.disconnect(); };
    }, [auto]);

    // Tilted like a sheet on a desk: follows the pointer a little, straightens on scroll
    useGSAP(() => {
        gsap.registerPlugin(ScrollTrigger);
        const el = root.current;
        if (!el) return;
        const mm = gsap.matchMedia();
        mm.add('(min-width: 992px) and (prefers-reduced-motion: no-preference)', () => {
            const tilt = el.querySelector<HTMLElement>('.wd-tilt');
            const desk = el.querySelector<HTMLElement>('.wd-desk');
            if (!tilt || !desk) return;
            gsap.fromTo(tilt, { rotateY: -17, rotateX: 7, rotateZ: 1.5 }, {
                rotateY: 0, rotateX: 0, rotateZ: 0, ease: 'none',
                scrollTrigger: { trigger: el.closest('.wd-hero') ?? el, start: 'top top', end: '55% top', scrub: true },
            });
            const toX = gsap.quickTo(desk, 'rotationY', { duration: 0.9, ease: 'power3' });
            const toY = gsap.quickTo(desk, 'rotationX', { duration: 0.9, ease: 'power3' });
            const move = (e: PointerEvent) => {
                toX((e.clientX / window.innerWidth - 0.5) * 7);
                toY((0.5 - e.clientY / window.innerHeight) * 5);
            };
            window.addEventListener('pointermove', move, { passive: true });
            return () => window.removeEventListener('pointermove', move);
        });
        return () => mm.revert();
    }, { scope: root });

    return (
        <div className="wd-site" ref={root}>
            <div className="wd-desk">
                <div className="wd-tilt">
                    <div className="wd-window">
                        <div className="sd-browser-bar">
                            <span className="sd-dots" aria-hidden="true"><i /><i /><i /></span>
                            <div className="wd-tabs" role="group" aria-label="Pages of this website">
                                {pages.map((p, i) => (
                                    <button key={p.tab} type="button" aria-pressed={i === active} onClick={() => { setAuto(false); setActive(i); }}>{p.tab}</button>
                                ))}
                            </div>
                            <span className="sd-url" aria-hidden="true"><LockKeyhole /> lirostudios.com{pages[active]!.path}</span>
                        </div>
                        <div className="wd-view">
                            {pages.map((p, i) => (
                                <div key={p.tab} className={i === active ? 'wd-shot is-on' : 'wd-shot'} aria-hidden={i !== active}>
                                    <Image className="sd-img-cover" src={p.wire} alt="" priority={i === 0} sizes="(max-width: 991px) 100vw, 900px" />
                                    <div className="wd-live"><Image className="sd-img-cover" src={p.live} alt={p.alt} priority={i === 0} sizes="(max-width: 991px) 100vw, 900px" /></div>
                                    <span className="wd-line" aria-hidden="true" />
                                </div>
                            ))}
                            <span className="wd-stage-tag" key={active} aria-hidden="true"><i>Wireframe</i><i>Live site</i></span>
                        </div>
                    </div>
                    <div className="wd-phone" aria-hidden="true">
                        <div>
                            {pages.map((p, i) => (
                                <div key={p.tab} className={i === active ? 'wd-shot is-on' : 'wd-shot'}>
                                    <Image className="sd-img-cover" src={p.phoneWire} alt="" sizes="240px" />
                                    <div className="wd-live"><Image className="sd-img-cover" src={p.phone} alt="" sizes="240px" /></div>
                                    <span className="wd-line" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SiteWindow;
