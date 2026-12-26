"use client";
/**
 * Digital Marketing service page (rebuilt Dec 2026).
 * Hero with the phone showcase → one customer's journey through the four
 * channels → ad budget calculator → how we work → ad creatives → CTA.
 */
import Image from 'next/image';
import Link from 'next/link';
import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, BarChart3, Map, Rocket, SearchCheck } from 'lucide-react';
import { fadeAnimation } from '@/hooks/useGsapAnimation';
import { useCursorAndBackground } from '@/hooks/useCursorAndBackground';
import useScrollSmooth from '@/hooks/useScrollSmooth';
import BackToTop from '@/components/shared/BackToTop/BackToTop';
import HomeMainHeader from '@/layouts/headers/HomeMainHeader';
import MainFooter from '@/layouts/footers/MainFooter';
import ExploreServices from '@/components/service/ExploreServices/ExploreServices';
import { SectionHead } from '@/components/service/ServiceDetail/ServiceSections';
import DigitalMarketingHero from '@/components/service/DigitalMarketingService/DigitalMarketingHero';
import CustomerJourney from '@/components/service/DigitalMarketingService/CustomerJourney';
import BudgetCalculator from '@/components/service/DigitalMarketingService/BudgetCalculator';
import '@/components/service/SocialMediaMarketing/social-marketing.scss';
import '@/components/service/DigitalMarketingService/digital-marketing.scss';
import petSpa from '../../../../public/assets/img/project-img/pro-1.png';
import petCard from '../../../../public/assets/img/project-img/JhonBhow.jpg';
import construction from '../../../../public/assets/img/project-img/554194483_17925538836135974_1392314382053237986_n..webp';
import saleBillboard from '../../../../public/assets/img/project-img/554811231_17925445173135974_3927515930408068838_n..webp';
import eventBillboard from '../../../../public/assets/img/project-img/565158960_17927490606135974_6826940222980642846_n..webp';

const steps = [
    { Icon: SearchCheck, title: 'Audit', text: 'We check your site, ads, tracking and competitors, and show you what is leaking.' },
    { Icon: Map, title: 'Plan', text: 'Channels, budget and targets on one page, agreed with you before any spend.' },
    { Icon: Rocket, title: 'Launch', text: 'Pages, ads and emails go live together, with tracking tested first.' },
    { Icon: BarChart3, title: 'Improve', text: 'We move budget to what works and send you a clear report every month.' },
];

const ads = [
    { image: eventBillboard, title: 'Event Stories', type: 'Outdoor', alt: 'Event Stories billboard on a city street at night' },
    { image: petSpa, title: 'I Lov Petz', type: 'Social post', alt: 'I Lov Petz post: a cat in a spa towel with the line Even pets deserve spa days' },
    { image: petCard, title: 'I Lov Petz', type: 'Story', alt: 'I Lov Petz story: a dog in a suit and sunglasses holding out a card' },
    { image: construction, title: 'PG Associates', type: 'Social post', alt: 'PG Associates post: a smiling engineer in a yellow helmet' },
    { image: saleBillboard, title: 'Hastham Naturals', type: 'Sale billboard', alt: 'Hastham Naturals sale billboard, 50% off' },
];

const DigitalMarketingService = () => {
    useCursorAndBackground({ customClass: 'tp-magic-cursor' });
    useScrollSmooth();
    const stepsRef = useRef<HTMLOListElement>(null);

    useGSAP(() => {
        const timer = setTimeout(() => fadeAnimation(), 100);
        return () => clearTimeout(timer);
    });
    // The step line fills, and each step lights up, as the section scrolls by
    useGSAP(() => {
        const list = stepsRef.current;
        if (!list) return;
        const items = Array.from(list.children);
        const paint = (p: number) => {
            list.style.setProperty('--p', String(p));
            items.forEach((li, i) => li.classList.toggle('is-lit', p >= i / items.length + 0.02));
        };
        if (globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            paint(1);
            return;
        }
        ScrollTrigger.create({ trigger: list, start: 'top 80%', end: 'bottom 55%', onUpdate: (self) => paint(self.progress), onRefresh: (self) => paint(self.progress) });
    });

    return (
        <>
            <div id="magic-cursor" className="cursor-bg-red">
                <div id="ball"></div>
            </div>
            <BackToTop />
            <HomeMainHeader />

            <div id="smooth-wrapper">
                <div id="smooth-content">
                    <main className="sd-page mk-page">
                        <DigitalMarketingHero />

                        <section className="sd-section" aria-labelledby="mk-journey">
                            <div className="sd-container">
                                <SectionHead
                                    eyebrow="What we do"
                                    title={<span id="mk-journey">From first search <span className="sd-gradient-text">to happy customer</span></span>}
                                    text="Four channels, one path. Follow a couple planning their wedding to see how each part hands over to the next."
                                />
                                <CustomerJourney />
                                <p className="mk-note">Example screens, made with our client Event Stories&apos; brand.</p>
                            </div>
                        </section>

                        <section className="sd-section" aria-labelledby="mk-calc">
                            <div className="sd-container">
                                <SectionHead
                                    eyebrow="Plan your budget"
                                    title={<span id="mk-calc">What could your <span className="sd-gradient-text">ad budget</span> bring?</span>}
                                    text="Move the sliders to match your business and see what the numbers say."
                                />
                                <BudgetCalculator />
                            </div>
                        </section>

                        <section className="sd-section" id="process" aria-labelledby="mk-process">
                            <div className="sd-container">
                                <SectionHead
                                    eyebrow="How we work"
                                    title={<span id="mk-process">Clear steps, <span className="sd-gradient-text">clear numbers</span></span>}
                                    text="You always know what is running, what it costs and what it brings in."
                                />
                                <ol className="sm-steps" ref={stepsRef}>
                                    {steps.map(({ Icon, title, text }) => (
                                        <li key={title}>
                                            <span className="sm-step-icon"><Icon /></span>
                                            <h3 className="sd-h3">{title}</h3>
                                            <p className="sd-text">{text}</p>
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        </section>

                        <section className="sd-section" id="creatives" aria-labelledby="mk-ads">
                            <div className="sd-container">
                                <SectionHead
                                    eyebrow="Recent work"
                                    title={<span id="mk-ads">Creatives that <span className="sd-gradient-text">stop the scroll</span></span>}
                                    text="Posts, stories and billboards our own team designed for clients."
                                />
                                <ul className="mk-ads">
                                    {ads.map(({ image, title, type, alt }) => {
                                        const ratio = image.width / image.height;
                                        return (
                                            <li key={alt} className={ratio > 1 ? 'is-wide' : ''} style={{ '--ratio': ratio } as React.CSSProperties}>
                                                <figure className="tp_fade_anim">
                                                    <div className="mk-ads-media">
                                                        <Image src={image} alt={alt} className="sd-img-cover" sizes={ratio > 1 ? '(max-width: 767px) 94vw, 700px' : '(max-width: 767px) 46vw, 460px'} />
                                                    </div>
                                                    <figcaption><b>{title}</b>{type}</figcaption>
                                                </figure>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        </section>

                        <section className="sd-section">
                            <div className="sd-container">
                                <div className="sd-cta tp_fade_anim">
                                    <span className="sd-pill">Digital Marketing</span>
                                    <h2 className="sd-h2" style={{ marginTop: 24 }}>Ready to turn clicks into customers?</h2>
                                    <p className="sd-lead">Tell us your goal and budget. We&apos;ll come back with a plan and honest numbers.</p>
                                    <div className="sd-actions">
                                        <Link className="sd-btn sd-btn-primary" href="/contact">
                                            Book a strategy call <ArrowUpRight />
                                        </Link>
                                        <Link className="sd-btn sd-btn-ghost" href="/service">
                                            All services
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <ExploreServices currentPath="/DigitalMarketingService" />
                    </main>
                    <MainFooter />
                </div>
            </div>
        </>
    );
};

export default DigitalMarketingService;
