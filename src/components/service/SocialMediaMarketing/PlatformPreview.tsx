"use client";
/**
 * Platform switcher: one client story, shown the way each platform shows it.
 * Moves on by itself until the visitor picks a platform.
 */
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Bookmark, CheckCheck, Heart, MessageCircle, MoreHorizontal, Play, Repeat2, Send, Share2, ThumbsUp } from 'lucide-react';
import { FacebookSvg, InstagramSvg, LinkedinSvg, WhatsAppSvg } from '@/svg';
import portrait from '../../../../public/assets/img/client-projects/vedhus-organic.webp';
import wide from '../../../../public/assets/img/client-projects/vedhus-brand-kit.webp';

const CLIENT = "Vedhu's Organic";
const AUTO_MS = 4200;

export const YoutubeSvg = () => (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path fill="currentColor" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.7 15.1V8.9L15.5 12l-5.8 3.1Z" />
    </svg>
);

export const platforms = [
    { name: 'Instagram', text: 'Reels, stories and carousels that stop the scroll.', Icon: InstagramSvg, color: '#e1306c' },
    { name: 'Facebook', text: 'Community groups and paid reach for local growth.', Icon: FacebookSvg, color: '#1877f2' },
    { name: 'LinkedIn', text: 'Thought leadership and hiring for B2B brands.', Icon: LinkedinSvg, color: '#0a66c2' },
    { name: 'YouTube', text: 'Shorts and long-form video people search for.', Icon: YoutubeSvg, color: '#ff0033' },
    { name: 'WhatsApp', text: 'Broadcasts and direct chats that close sales.', Icon: WhatsAppSvg, color: '#1fa855' },
] as const;

type PlatformName = (typeof platforms)[number]['name'];

const Head = ({ sub }: { sub: string }) => (
    <div className="sm-mock-head">
        <i>V</i>
        <span><b>{CLIENT}</b><small>{sub}</small></span>
        <MoreHorizontal />
    </div>
);

const Shot = ({ tall = false }: { tall?: boolean }) => (
    <Image
        src={tall ? portrait : wide}
        alt={tall ? "Vedhu's Organic hair oil and soaps" : "Vedhu's Organic gift box, hair oil, soaps and bag"}
        className="sd-img-cover"
        sizes="(max-width: 767px) 90vw, 560px"
    />
);

const Mock = ({ name }: { name: PlatformName }) => {
    switch (name) {
        case 'Instagram':
            return (
                <div className="sm-mock is-insta">
                    <Head sub="Salem, Tamil Nadu" />
                    <div className="sm-mock-img is-tall"><Shot tall /></div>
                    <div className="sm-mock-dots"><i /><i /><i /><i /></div>
                    <div className="sm-mock-acts"><Heart className="is-liked" /><MessageCircle /><Send /><Bookmark /></div>
                    <p><b>{CLIENT}</b> Slow-made hair oil, straight from the garden.</p>
                </div>
            );
        case 'Facebook':
            return (
                <div className="sm-mock">
                    <Head sub="Sponsored" />
                    <p>Handmade soaps and hair oil, packed as a gift. Made in small batches, close to home.</p>
                    <div className="sm-mock-img"><Shot /></div>
                    <div className="sm-mock-row"><span><ThumbsUp /> Like</span><span><MessageCircle /> Comment</span><span><Share2 /> Share</span></div>
                </div>
            );
        case 'LinkedIn':
            return (
                <div className="sm-mock">
                    <Head sub="Organic personal care" />
                    <p>One tree, drawn once, now sits on every box, bottle and card we make. Here is how our packaging came together.</p>
                    <div className="sm-mock-img"><Shot /></div>
                    <div className="sm-mock-row"><span><ThumbsUp /> Like</span><span><MessageCircle /> Comment</span><span><Repeat2 /> Repost</span></div>
                </div>
            );
        case 'YouTube':
            return (
                <div className="sm-mock is-tube">
                    <div className="sm-mock-img is-video">
                        <Shot />
                        <span className="sm-mock-play"><Play /></span>
                        <span className="sm-mock-bar"><i /></span>
                    </div>
                    <h4>How we make our hibiscus hair oil</h4>
                    <Head sub="Subscribe for more" />
                </div>
            );
        case 'WhatsApp':
            return (
                <div className="sm-mock is-chat">
                    <Head sub="Business account" />
                    <div className="sm-chat">
                        <div className="sm-bubble is-us">
                            <div className="sm-mock-img"><Shot /></div>
                            Our festive gift box is ready. Want one kept for you?
                        </div>
                        <div className="sm-bubble">Yes please! Can it reach me by Friday?</div>
                        <div className="sm-bubble is-us">It can. Sending you the order link now. <CheckCheck /></div>
                    </div>
                </div>
            );
    }
};

const PlatformPreview = () => {
    const root = useRef<HTMLDivElement>(null);
    const [active, setActive] = useState(0);
    const [auto, setAuto] = useState(false);
    const picked = useRef(false);

    useEffect(() => {
        const el = root.current;
        if (!el || globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const io = new IntersectionObserver(([entry]) => setAuto(!!entry?.isIntersecting && !picked.current), { threshold: 0.35 });
        io.observe(el);
        return () => io.disconnect();
    }, []);

    useEffect(() => {
        if (!auto) return;
        const timer = setInterval(() => setActive((a) => (a + 1) % platforms.length), AUTO_MS);
        return () => clearInterval(timer);
    }, [auto]);

    const pick = (i: number) => {
        picked.current = true;
        setAuto(false);
        setActive(i);
    };
    const current = platforms[active]!;

    return (
        <div className="sm-switch" ref={root} style={{ '--brand': current.color } as React.CSSProperties}>
            <ul className="sm-switch-list">
                {platforms.map(({ name, text, Icon, color }, i) => (
                    <li key={name}>
                        <button
                            type="button"
                            aria-pressed={i === active}
                            className={`${i === active ? 'is-active' : ''} ${auto ? 'is-auto' : ''}`}
                            style={{ '--brand': color } as React.CSSProperties}
                            onClick={() => pick(i)}
                        >
                            <span className="sm-switch-icon"><Icon /></span>
                            <span className="sm-switch-text"><b>{name}</b><span>{text}</span></span>
                        </button>
                    </li>
                ))}
            </ul>
            <div className="sm-switch-stage">
                <Mock key={current.name} name={current.name} />
                <small className="sm-switch-note">Sample posts for our client {CLIENT}</small>
            </div>
        </div>
    );
};

export default PlatformPreview;
