"use client";
/**
 * "From search to sale": the four channels told as one customer's journey.
 * Desktop: the preview stays in place while the steps scroll past and swap it.
 * Tablet and phone: each step carries its own preview.
 * The previews are examples that use our client Event Stories' brand.
 */
import { useRef, useState } from 'react';
import Image from 'next/image';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check, Mail, MousePointerClick, Search, Target } from 'lucide-react';
import eventStories from '../../../../public/assets/img/client-projects/event-stories.webp';

const SearchMock = () => (
    <div className="mk-card mk-search">
        <div className="mk-search-bar"><Search /> wedding planner near me</div>
        <div className="mk-result is-ours">
            <div>
                <small>Event Stories</small>
                <b>Event Stories: An Elegant Wedding Planner</b>
                <p>Mandap, decor and full wedding planning, handled by one team.</p>
            </div>
            <Image src={eventStories} alt="" sizes="110px" />
        </div>
        <div className="mk-result"><div><i /><i /><i /></div></div>
        <div className="mk-result"><div><i /><i /><i /></div></div>
    </div>
);

const AdMock = () => (
    <div className="mk-card mk-ad">
        <div className="mk-ad-head">
            <span className="mk-avatar">ES</span>
            <span><b>Event Stories</b><small>Sponsored</small></span>
        </div>
        <div className="mk-ad-img"><Image src={eventStories} alt="" className="sd-img-cover" sizes="400px" /></div>
        <div className="mk-ad-foot"><b>Planning a wedding this season?</b><span className="mk-btn">Get a quote</span></div>
    </div>
);

const LandingMock = () => (
    <div className="mk-card mk-land">
        <div className="mk-browser"><i /><i /><i /></div>
        <div className="mk-land-hero">
            <Image src={eventStories} alt="" className="sd-img-cover" sizes="480px" />
            <b>Your wedding, beautifully planned</b>
        </div>
        <div className="mk-form">
            <span>Your name</span>
            <span>Wedding date</span>
            <span className="mk-btn">Check my date</span>
        </div>
    </div>
);

const FollowMock = () => (
    <div className="mk-card mk-mail">
        <div className="mk-ad-head">
            <span className="mk-avatar">ES</span>
            <span><b>Event Stories</b><small>to you</small></span>
        </div>
        <h4>Thank you! We have saved your date.</h4>
        <p>Here are three decor ideas for your venue. Reply with your favourite and we will plan a call.</p>
        <ol>
            <li className="is-done"><Check /> Right away <span>Thank you note</span></li>
            <li className="is-done"><Check /> Day 3 <span>Decor ideas</span></li>
            <li><Mail /> Day 7 <span>Book a call</span></li>
        </ol>
    </div>
);

const steps = [
    { Icon: Search, tag: 'SEO', title: 'They search, and find you', text: 'We fix the technical basics, write pages around what people really type, and build your local presence.', points: ['Technical SEO', 'Local search', 'Content that ranks'], Mock: SearchMock },
    { Icon: Target, tag: 'Paid ads', title: 'They see you again', text: 'Search and social ads reach people who are ready to buy, with a budget and a target you agree first.', points: ['Google Ads', 'Meta ads', 'Retargeting'], Mock: AdMock },
    { Icon: MousePointerClick, tag: 'Conversion', title: 'They land, and act', text: 'One clear page, one clear next step. We test headlines, forms and layout so more visitors get in touch.', points: ['Landing pages', 'A/B testing', 'Form tracking'], Mock: LandingMock },
    { Icon: Mail, tag: 'Email automation', title: 'They come back', text: 'Timely follow-ups go out on their own, so no enquiry goes cold and past customers return.', points: ['Welcome series', 'Reminders', 'Repeat offers'], Mock: FollowMock },
];

const CustomerJourney = () => {
    const rootRef = useRef<HTMLDivElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);
    const [active, setActive] = useState(0);

    useGSAP(() => {
        const mm = gsap.matchMedia();
        mm.add('(min-width: 992px)', () => {
            const items = gsap.utils.toArray<HTMLElement>('.mk-step', rootRef.current);
            const last = items[items.length - 1];
            if (!stageRef.current || !last) return;
            // Every step is as tall as the stage, so the stage ends level with the last step
            ScrollTrigger.create({ trigger: stageRef.current, start: 'top 130px', endTrigger: last, end: 'top 130px', pin: true, pinSpacing: false, invalidateOnRefresh: true });
            items.forEach((item, i) => {
                ScrollTrigger.create({ trigger: item, start: 'top 55%', end: 'bottom 55%', onToggle: (self) => { if (self.isActive) setActive(i); } });
            });
        });
        return () => mm.revert();
    }, { scope: rootRef });

    return (
        <div className="mk-journey" ref={rootRef}>
            <ol className="mk-steps">
                {steps.map(({ Icon, tag, title, text, points, Mock }, i) => (
                    <li key={tag} className={`mk-step ${i === active ? 'is-active' : ''}`}>
                        <span className="mk-tag"><Icon /> {tag}</span>
                        <h3>{title}</h3>
                        <p className="sd-text">{text}</p>
                        <ul>{points.map((p) => <li key={p}>{p}</li>)}</ul>
                        <div className="mk-inline" aria-hidden="true"><Mock /></div>
                    </li>
                ))}
            </ol>
            <div className="mk-stage" ref={stageRef} aria-hidden="true">
                {steps.map(({ tag, Mock }, i) => (
                    <div key={tag} className={`mk-view ${i === active ? 'is-active' : ''} ${i < active ? 'is-past' : ''}`}><Mock /></div>
                ))}
                <div className="mk-dots">{steps.map(({ tag }, i) => <i key={tag} className={i <= active ? 'is-on' : ''} />)}</div>
            </div>
        </div>
    );
};

export default CustomerJourney;
