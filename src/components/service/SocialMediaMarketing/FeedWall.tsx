"use client";
/**
 * Hero visual: a tilted 3D wall of client posts drifting up and down, with a
 * phone in front that plays the same posts one after another.
 */
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Bookmark, Heart, MessageCircle, Send } from 'lucide-react';
import { featuredProjects } from '@/data/featuredProjects';

const COLUMNS = [0, 1, 2].map((c) => featuredProjects.filter((_, i) => i % 3 === c));
const REEL = [8, 2, 0, 7, 5].map((i) => featuredProjects[i]!);
const REEL_MS = 3400;

const FeedWall = () => {
    const root = useRef<HTMLDivElement>(null);
    const [active, setActive] = useState(0);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const el = root.current;
        if (!el) return;
        const io = new IntersectionObserver(([entry]) => setVisible(!!entry?.isIntersecting));
        io.observe(el);
        return () => io.disconnect();
    }, []);

    useEffect(() => {
        if (!visible || globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const timer = setInterval(() => setActive((a) => (a + 1) % REEL.length), REEL_MS);
        return () => clearInterval(timer);
    }, [visible]);

    return (
        <div className={`sm-stage ${visible ? 'is-playing' : ''}`} ref={root} aria-hidden="true">
            <div className="sm-wall">
                {COLUMNS.map((column, c) => (
                    <div className="sm-wall-col" key={column[0]!.id}>
                        <div className="sm-wall-track">
                            {[...column, ...column].map((post, i) => (
                                <div className="sm-wall-post" key={`${post.id}-${i < column.length ? 'a' : 'b'}`}>
                                    <Image src={post.image!} alt="" className="sd-img-cover" sizes="230px" loading={c === 0 ? 'eager' : 'lazy'} />
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            <div className="sm-phone">
                <div className="sm-phone-screen">
                    {REEL.map((post, i) => (
                        <div key={post.id} className={`sm-phone-shot ${i === active ? 'is-active' : ''}`}>
                            {/* blurred copy fills the tall screen, the post itself stays uncropped */}
                            <Image src={post.image!} alt="" className="sd-img-cover sm-phone-fill" sizes="64px" />
                            <Image src={post.image!} alt="" className="sm-phone-post" sizes="280px" />
                        </div>
                    ))}
                    <div className="sm-phone-bars">
                        {REEL.map((post, i) => (
                            <i key={post.id} className={i < active ? 'is-done' : i === active ? 'is-now' : ''} />
                        ))}
                    </div>
                    <Heart key={active} className="sm-phone-heart" />
                    <div className="sm-phone-side">
                        <Heart /><MessageCircle /><Send /><Bookmark />
                    </div>
                    <div className="sm-phone-caption">
                        <b>{REEL[active]!.title}</b>
                        <span>by Liro Studios</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FeedWall;
