"use client";
/** One photo, cropped live to each format it is delivered in. */
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { FileText, Film, Image as ImageIcon, Smartphone } from 'lucide-react';
import product from '../../../../public/assets/img/content-production/product.webp';

// w and h are percentages of the 3:2 photo, chosen so the crop has the named ratio
const formats = [
    { Icon: Film, name: 'Brand film', ratio: '16:9', text: 'For your website, YouTube and in-store screens.', w: 94, h: 79.3 },
    { Icon: Smartphone, name: 'Reel', ratio: '9:16', text: 'Short and vertical, made for Instagram and Shorts.', w: 34.5, h: 92 },
    { Icon: ImageIcon, name: 'Feed post', ratio: '4:5', text: 'Stills and carousels that fill the feed.', w: 45.9, h: 86 },
    { Icon: FileText, name: 'Blog cover', ratio: '2:1', text: 'A wide lead image for articles and emails.', w: 88, h: 66 },
];

const FormatFrames = () => {
    const rootRef = useRef<HTMLDivElement>(null);
    const [active, setActive] = useState(0);
    const [auto, setAuto] = useState(true);

    // Steps through the formats while on screen, until the visitor picks one
    useEffect(() => {
        const root = rootRef.current;
        if (!root || !auto || globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        let timer: ReturnType<typeof setInterval> | undefined;
        const io = new IntersectionObserver(([entry]) => {
            clearInterval(timer);
            if (entry?.isIntersecting) timer = setInterval(() => setActive((a) => (a + 1) % formats.length), 2800);
        }, { threshold: 0.35 });
        io.observe(root);
        return () => { clearInterval(timer); io.disconnect(); };
    }, [auto]);

    const f = formats[active]!;
    const x = (100 - f.w) / 2;
    const y = (100 - f.h) / 2;

    return (
        <div className="cp-formats" ref={rootRef}>
            <ul className="cp-format-list">
                {formats.map(({ Icon, name, ratio, text }, i) => (
                    <li key={name}>
                        <button type="button" aria-pressed={i === active} onClick={() => { setAuto(false); setActive(i); }}>
                            <Icon />
                            <span><b>{name}</b><small>{text}</small></span>
                            <em>{ratio}</em>
                        </button>
                    </li>
                ))}
            </ul>
            <div className="cp-frame-stage">
                <Image src={product} alt="Glossy 3D Liro Studios logo on a round wooden stand" className="sd-img-cover cp-frame-dim" sizes="(max-width: 991px) 94vw, 760px" />
                <Image src={product} alt="" className="sd-img-cover cp-frame-crop" sizes="(max-width: 991px) 94vw, 760px" style={{ clipPath: `inset(${y}% ${x}% round 14px)` }} />
                <span className="cp-frame-line" aria-hidden="true" style={{ inset: `${y}% ${x}%` }}><i>{f.ratio}</i></span>
            </div>
        </div>
    );
};

export default FormatFrames;
