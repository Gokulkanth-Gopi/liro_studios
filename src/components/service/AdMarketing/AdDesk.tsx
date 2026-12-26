"use client";
/** The six things we run: pick one and its scene plays on the stage beside it. */
import { useId, useState } from 'react';
import Image from 'next/image';
import { Check, Heart, MousePointer2, Play, Search } from 'lucide-react';
import type { ServicePageData } from '@/data/servicePagesData';
import { samples } from './samples';

const [clay, saree, flowers, events] = samples as [typeof samples[0], typeof samples[0], typeof samples[0], typeof samples[0]];
/** A photo, or a close-up of one part of it */
const Pic = ({ of, at, zoom }: { of: typeof clay; at?: string; zoom?: number }) => (
    <span className="am-pic"><Image src={of.photo} alt="" fill sizes="280px" style={{ objectPosition: at ?? of.square, scale: zoom, transformOrigin: at }} /></span>
);

const scenes: React.ReactNode[] = [
    // Google Ads
    <div className="am-s-google" key="google">
        <div className="am-s-bar"><Search /><span>handmade clay cups</span></div>
        <div className="am-s-shop">
            {([['72% 22%', 1.9], ['30% 62%', 1.9], ['88% 42%', 2.5]] as const).map(([at, zoom], i) => <div key={at}><Pic of={clay} at={at} zoom={zoom} /><i /><i style={{ width: `${60 - i * 10}%` }} /></div>)}
        </div>
        <div className="am-s-top"><small>Sponsored</small><strong>Made by hand, made to last</strong><i /><i style={{ width: '70%' }} /></div>
        <div className="am-s-rest"><i style={{ width: '45%' }} /><i /><i style={{ width: '80%' }} /></div>
    </div>,
    // Meta Ads
    <div className="am-s-meta" key="meta">
        <div className="am-s-phone">
            <div className="am-s-scroll">
                {[flowers, events, clay].map((s, i) => (
                    <div className={i === 2 ? 'am-s-post is-ad' : 'am-s-post'} key={s.label}>
                        <div><b /><span>{i === 2 ? 'Sponsored' : ''}</span></div>
                        <Pic of={s} />
                        <p>{i === 2 ? s.button : ''}</p>
                    </div>
                ))}
            </div>
            <Heart className="am-s-heart" />
        </div>
    </div>,
    // Retargeting
    <div className="am-s-return" key="return">
        <svg viewBox="0 0 600 420" preserveAspectRatio="none" aria-hidden="true"><path className="am-s-way" d="M117 80H600C652 80 652 308 600 308H117" pathLength={1} /></svg>
        {[['Visits your site', saree], ['Leaves', null], ['Comes back', saree], ['Sees your ad', saree]].map(([text, s], i) => (
            <div key={text as string} className={`am-s-stop am-s-stop-${i}`}>
                <div>{s ? <Pic of={s as typeof clay} at={i === 3 ? '30% 50%' : undefined} /> : <span className="am-s-away" />}{i === 2 && <Check />}</div>
                <p>{text as string}</p>
            </div>
        ))}
    </div>,
    // Ad Creative
    <div className="am-s-made" key="made">
        <div><div className="am-s-frame"><Pic of={flowers} /><strong>Fresh flowers, every morning</strong></div><p>Static</p></div>
        <div><div className="am-s-frame am-s-video"><Pic of={flowers} at="70% 50%" /><Play /><i /></div><p>Video</p></div>
        <div><div className="am-s-frame am-s-slides"><div>{([['92% 50%', 1], ['80% 88%', 2.2], ['60% 90%', 2.4]] as const).map(([at, zoom]) => <Pic key={at} of={flowers} at={at} zoom={zoom} />)}</div><span><i /><i /><i /></span></div><p>Carousel</p></div>
    </div>,
    // Conversion Tracking
    <div className="am-s-track" key="track">
        <div className="am-s-from"><Pic of={clay} /><MousePointer2 /></div>
        <ol>{['Tapped the ad', 'Opened the page', 'Added to cart', 'Placed an order'].map((t) => <li key={t}><span><Check /></span>{t}</li>)}</ol>
        <p>This order came from <b>Instagram story</b></p>
    </div>,
    // Budget Optimization
    <div className="am-s-budget" key="budget">
        <p>One budget, moved to what works</p>
        <div className="am-s-stack">{['Story', 'Search', 'Post', 'Banner'].map((t) => <div key={t}><span>{t}</span></div>)}</div>
        <div className="am-s-lines">{['Story', 'Search', 'Post', 'Banner'].map((t) => <div key={t}><span>{t}</span><i><b /></i></div>)}</div>
    </div>,
];

const AdDesk = ({ page }: { page: ServicePageData }) => {
    const [open, setOpen] = useState(0);
    const id = useId();
    return (
        <div className="am-desk tp_fade_anim">
            <div className="am-list">
                {page.offerings.map((o, i) => (
                    <div key={o.title} className={i === open ? 'am-item is-open' : 'am-item'}>
                        <h3><button type="button" aria-expanded={i === open} aria-controls={`${id}${i}`} onClick={() => setOpen(i)}>{o.title}</button></h3>
                        <div className="am-item-body" id={`${id}${i}`}><p>{o.text}</p></div>
                    </div>
                ))}
            </div>
            <div className={`am-stage am-stage-${open}`} aria-hidden="true">
                <div className="am-scene" key={open}>{scenes[open]}</div>
            </div>
        </div>
    );
};

export default AdDesk;
