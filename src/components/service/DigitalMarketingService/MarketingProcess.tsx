"use client";
/** Four steps on one board, each showing the kind of document the client gets. */
import { useEffect, useRef } from 'react';
import { Check, TriangleAlert } from 'lucide-react';

const Audit = () => (
    <ul className="mk-doc mk-doc-audit">
        {[['Page speed', false], ['Ad tracking', true], ['Landing pages', false], ['Local listing', true], ['Competitors', true]].map(([label, ok]) => (
            <li key={String(label)} className={ok ? 'is-ok' : ''}>{ok ? <Check /> : <TriangleAlert />}{label}<span>{ok ? 'Good' : 'Fix first'}</span></li>
        ))}
    </ul>
);

const Plan = () => (
    <ul className="mk-doc mk-doc-plan">
        {[['Search ads', 82], ['Social ads', 60], ['SEO', 44], ['Email', 22]].map(([label, w]) => (
            <li key={String(label)}>{label}<i style={{ '--w': `${w}%` } as React.CSSProperties} /></li>
        ))}
    </ul>
);

const Launch = () => (
    <ul className="mk-doc mk-doc-launch">
        {['Tracking tested', 'Landing page live', 'Ads running', 'Emails switched on'].map((label) => (
            <li key={label}>{label}<i /></li>
        ))}
    </ul>
);

const Improve = () => (
    <div className="mk-doc mk-doc-improve">
        <svg aria-hidden="true" viewBox="0 0 320 170" fill="none" preserveAspectRatio="none">
            <path d="M0 40H320M0 90H320M0 140H320" stroke="#e6e9ec" />
            <path className="is-cost" d="M4 62C60 66 90 84 140 92S250 118 316 122" stroke="#9aa1a9" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            <path className="is-sales" d="M4 136C50 132 80 118 120 112S200 78 240 52 290 24 316 18" stroke="#3f9d31" strokeWidth="5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
        <p><span><i style={{ background: '#3f9d31' }} />Enquiries</span><span><i style={{ background: '#9aa1a9' }} />Cost per enquiry</span></p>
    </div>
);

const steps = [
    { title: 'Audit', text: 'We check your site, ads, tracking and competitors, and show you what is leaking.', Doc: Audit },
    { title: 'Plan', text: 'Channels, budget and targets on one page, agreed with you before any spend.', Doc: Plan },
    { title: 'Launch', text: 'Pages, ads and emails go live together, with tracking tested first.', Doc: Launch },
    { title: 'Improve', text: 'We move budget to what works and send you a clear report every month.', Doc: Improve },
];

const MarketingProcess = () => {
    const ref = useRef<HTMLOListElement>(null);

    // Each document plays once, when its card comes into view
    useEffect(() => {
        const io = new IntersectionObserver((entries) => entries.forEach((e) => {
            if (!e.isIntersecting) return;
            e.target.classList.add('is-seen');
            io.unobserve(e.target);
        }), { threshold: 0.35 });
        Array.from(ref.current?.children ?? []).forEach((li) => io.observe(li));
        return () => io.disconnect();
    }, []);

    return (
        <ol className="mk-board" ref={ref}>
            {steps.map(({ title, text, Doc }) => (
                <li key={title}>
                    <div className="mk-board-text"><h3>{title}</h3><p>{text}</p></div>
                    <div className="mk-board-doc" aria-hidden="true"><Doc /></div>
                </li>
            ))}
        </ol>
    );
};

export default MarketingProcess;
