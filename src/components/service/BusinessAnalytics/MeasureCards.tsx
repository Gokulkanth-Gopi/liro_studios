"use client";
/** "What we measure": each service shown as the screen a client would really read. Example data. */
import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import type { ServicePageData } from '@/data/servicePagesData';
import './measure-cards.scss';

/** Length of a bar or a slice, read by the stylesheet */
const size = (value: number) => ({ '--mea-size': value }) as React.CSSProperties;

const Tracking = () => (
    <ul className="mea-events">
        {['Page viewed', 'WhatsApp clicked', 'Form sent', 'Call made'].map((name) => (
            <li key={name}><span>{name}</span><em><Check /> Tracked</em></li>
        ))}
    </ul>
);

const Dashboard = () => (
    <div className="mea-dash">
        <div><small>Enquiries</small><b>128</b></div>
        <div><small>Cost per enquiry</small><b>₹240</b></div>
        <svg viewBox="0 0 300 96" preserveAspectRatio="none" aria-hidden="true">
            <path className="mea-area" d="M0 80 L43 70 L86 74 L129 52 L172 56 L215 34 L258 38 L300 12 V96 H0 Z" />
            <path className="mea-line" pathLength={1} d="M0 80 L43 70 L86 74 L129 52 L172 56 L215 34 L258 38 L300 12" />
        </svg>
        <p><span>1 Dec</span><span>15 Dec</span><span>31 Dec</span></p>
    </div>
);

const channels = [['Instagram', 38], ['Google Ads', 29], ['Search', 21], ['Direct', 12]] as const;
const Attribution = () => (
    <div className="mea-bars">
        <small>Share of sales</small>
        {channels.map(([name, share], i) => (
            <p key={name} className={`is-tone-${i}`}><span>{name}</span><i style={size(share / 38)} /><b>{share}%</b></p>
        ))}
    </div>
);

const groups = [['First visit', 54, 0], ['Came back', 31, 54], ['Regulars', 15, 85]] as const;
const Customers = () => (
    <div className="mea-groups">
        <svg viewBox="-60 -60 120 120" aria-hidden="true">
            <g transform="rotate(-90)">
                {groups.map(([name, share, from], i) => (
                    <circle key={name} className={`is-tone-${i}`} r="46" pathLength={100} strokeDasharray={`${share - 1.5} ${101.5 - share}`} strokeDashoffset={-from} />
                ))}
            </g>
        </svg>
        <ul>
            {groups.map(([name, share], i) => <li key={name} className={`is-tone-${i}`}><i />{name}<b>{share}%</b></li>)}
        </ul>
    </div>
);

const stages = [['Visited', '2,400', 1], ['Saw a product', '1,150', 0.74], ['Enquired', '210', 0.42], ['Bought', '64', 0.26]] as const;
const Funnel = () => (
    <ol className="mea-funnel">
        {stages.map(([name, count, width], i) => (
            <li key={name} className={i === 2 ? 'is-leak' : ''}>
                <span>{name}</span>
                <i style={size(width)}><b>{count}</b></i>
                {i === 2 && <em>Most leave here</em>}
            </li>
        ))}
    </ol>
);

const Report = () => (
    <div className="mea-report">
        <p><b>December report</b><span>1 page</span></p>
        <dl>
            <dt>Worked</dt><dd>Short product reels</dd>
            <dt>Fix</dt><dd>Contact form on phones</dd>
            <dt>Next</dt><dd>Reply within an hour</dd>
        </dl>
    </div>
);

/** Same order as the page's offerings */
const PICTURES = [Tracking, Dashboard, Attribution, Customers, Funnel, Report];

const Card = ({ title, text, index }: { title: string; text: string; index: number }) => {
    const ref = useRef<HTMLElement>(null);
    // Drawn in full unless the card is still below the screen; then it draws itself on arrival
    const [waiting, setWaiting] = useState(false);
    useEffect(() => {
        const io = new IntersectionObserver(([entry]) => {
            if (!entry) return;
            setWaiting(!entry.isIntersecting);
            if (entry.isIntersecting) io.disconnect();
        }, { threshold: 0.35 });
        if (ref.current) io.observe(ref.current);
        return () => io.disconnect();
    }, []);
    const Picture = PICTURES[index];
    return (
        <article className={waiting ? 'mea-card is-waiting' : 'mea-card'} ref={ref}>
            {Picture && <div className="mea-picture" aria-hidden="true"><Picture /></div>}
            <h3 className="sd-h3">{title}</h3>
            <p className="sd-text">{text}</p>
        </article>
    );
};

const MeasureCards = ({ offerings }: { offerings: ServicePageData['offerings'] }) => (
    <>
        <div className="mea-grid">
            {offerings.map((o, i) => <Card key={o.title} title={o.title} text={o.text} index={i} />)}
        </div>
        <p className="mea-note">The screens show example data.</p>
    </>
);

export default MeasureCards;
