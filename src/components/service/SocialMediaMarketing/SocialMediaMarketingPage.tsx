"use client";
/**
 * Social Media Marketing service page (rebuilt Dec 2026).
 * Same shell and design system (sd-*) as the other service pages:
 * hero with a stack of real client posts → platforms → services →
 * how we grow your audience → recent campaigns → CTA → explore more services.
 */
import Image, { StaticImageData } from 'next/image';
import Link from 'next/link';
import { useGSAP } from '@gsap/react';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { ArrowUpRight, Heart, MessageCircle, Send, Bookmark, Sparkles, Users, TrendingUp, PenLine, CalendarDays, Megaphone, BarChart3 } from 'lucide-react';
import { fadeAnimation } from '@/hooks/useGsapAnimation';
import { useCursorAndBackground } from '@/hooks/useCursorAndBackground';
import useScrollSmooth from '@/hooks/useScrollSmooth';
import BackToTop from '@/components/shared/BackToTop/BackToTop';
import HomeMainHeader from '@/layouts/headers/HomeMainHeader';
import MainFooter from '@/layouts/footers/MainFooter';
import ExploreServices from '@/components/service/ExploreServices/ExploreServices';
import { HoverImageCard, SectionHead } from '@/components/service/ServiceDetail/ServiceSections';
import { InstagramSvg, FacebookSvg, LinkedinSvg, WhatsAppSvg } from '@/svg';
import { marketingWork } from '@/data/showcaseData';

import imgBrandConnect from '../../../../public/assets/img/home-02/hero/hero-1.jpg';
import imgFeed from '../../../../public/assets/img/home-02/hero/hero-2.jpg';
import imgStudio from '../../../../public/assets/img/home-02/hero/hero-4.jpg';
import imgNetwork from '../../../../public/assets/img/home-02/hero/hero-5.jpg';
import imgCreator from '../../../../public/assets/img/home-02/hero/hero-6.jpg';
import imgCity from '../../../../public/assets/img/home-02/hero/hero-7.jpg';
import eventStoriesBrand from '../../../../public/assets/img/portfolio/event-Stories_04.jpg';
import eventStoriesLogos from '../../../../public/assets/img/portfolio/event-Stories_05.jpg';
import hasthamProcess from '../../../../public/assets/img/project-img/Grid Tumblr Banner.png';
import liroServices from '../../../../public/assets/img/Portfolio - Banner Img/Website-Assets.jpg';
import './social-marketing.scss';

const PATH = '/SocialMediaMarketingService';

const YoutubeSvg = () => (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path fill="currentColor" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.7 15.1V8.9L15.5 12l-5.8 3.1Z" />
    </svg>
);

const platforms = [
    { name: 'Instagram', text: 'Reels, stories and carousels that stop the scroll.', Icon: InstagramSvg },
    { name: 'Facebook', text: 'Community groups and paid reach for local growth.', Icon: FacebookSvg },
    { name: 'LinkedIn', text: 'Thought leadership and hiring for B2B brands.', Icon: LinkedinSvg },
    { name: 'YouTube', text: 'Shorts and long-form video people search for.', Icon: YoutubeSvg },
    { name: 'WhatsApp', text: 'Broadcasts and direct chats that close sales.', Icon: WhatsAppSvg },
];

const services: { title: string; text: string; image: StaticImageData; alt: string }[] = [
    { title: 'Content Strategy', text: 'Pillars, formats and a monthly calendar built around what your audience actually engages with.', image: imgFeed, alt: 'Brand post on a phone feed' },
    { title: 'Content Creation', text: 'Shoots, reels, carousels and copy produced in-house, ready for every platform.', image: imgStudio, alt: 'Studio shoot for social content' },
    { title: 'Social Campaigns', text: 'Launches, festive drives and offers planned end to end, with a clear goal for each.', image: imgCity, alt: 'Social campaign across platforms' },
    { title: 'Community Management', text: 'Comments, DMs and reviews answered in your brand voice, every day.', image: imgNetwork, alt: 'Connected community network' },
    { title: 'Influencer Marketing', text: 'Creators matched to your audience, briefed well, and measured on results.', image: imgCreator, alt: 'Creator editing content' },
    { title: 'Paid Social & Reporting', text: 'Targeted Meta and LinkedIn ads, with monthly reports on what worked and what is next.', image: imgBrandConnect, alt: 'Marketing dashboards on screens' },
];

const steps = [
    { Icon: Users, title: 'Listen', text: 'We audit your profiles, competitors and audience to find where you can win.' },
    { Icon: CalendarDays, title: 'Plan', text: 'Content pillars, a posting calendar and campaign moments, agreed with you.' },
    { Icon: PenLine, title: 'Create & publish', text: 'Our team shoots, designs, writes and schedules every post on time.' },
    { Icon: BarChart3, title: 'Engage & improve', text: 'We reply, measure, report monthly and double down on what performs.' },
];

const campaigns = [
    { image: eventStoriesBrand, title: 'Event Stories', tags: ['Branding', 'Social Media'], link: '/BrandingService' },
    { image: hasthamProcess, title: 'Hastham Naturals', tags: ['Logo Design', 'Illustration'], link: '/BrandingService' },
    { image: liroServices, title: 'Liro Service Creatives', tags: ['Social Media', 'Content'], link: '/ContentProductionService' },
    { image: eventStoriesLogos, title: 'Event Stories Logo Suite', tags: ['Logo System', 'Branding'], link: '/BrandingService' },
];

const feedPosts = [marketingWork[1], marketingWork[0], marketingWork[6]].filter(Boolean);

const scrollToId = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const smoother = ScrollSmoother.get();
    if (!smoother) return;
    e.preventDefault();
    smoother.scrollTo(`#${id}`, true, 'top 90px');
};

const SocialMediaMarketingPage = () => {
    useCursorAndBackground();
    useScrollSmooth();
    useGSAP(() => {
        const timer = setTimeout(() => fadeAnimation(), 100);
        return () => clearTimeout(timer);
    });

    return (
        <>
            <div id="magic-cursor" className="cursor-bg-red-2">
                <div id="ball"></div>
            </div>
            <BackToTop />
            <HomeMainHeader />

            <div id="smooth-wrapper">
                <div id="smooth-content">
                    <main className="sd-page sm-page">
                        {/* ---------- Hero ---------- */}
                        <section className="sm-hero" aria-labelledby="sm-title">
                            <div className="sd-container sm-hero-grid">
                                <div className="sm-hero-copy">
                                    <nav className="sd-crumb" aria-label="Breadcrumb">
                                        <Link href="/service">Our Services</Link> / <span>Social Media Marketing</span>
                                    </nav>
                                    <span className="sd-eyebrow">Elevating brands with strategic marketing</span>
                                    <h1 className="sd-h1" id="sm-title">
                                        Social media that grows <span className="sd-gradient-text">real communities</span>
                                    </h1>
                                    <p className="sd-lead">
                                        With over 10 years of experience as a versatile social media marketing agency, we craft content
                                        strategies, campaigns and community management that grow your brand where your customers spend their time.
                                    </p>
                                    <div className="sd-actions">
                                        <Link className="sd-btn sd-btn-primary" href="/contact">
                                            Let&apos;s talk <ArrowUpRight />
                                        </Link>
                                        <a className="sd-btn sd-btn-ghost" href="#campaigns" onClick={(e) => scrollToId(e, 'campaigns')}>
                                            See our campaigns
                                        </a>
                                    </div>
                                    <div className="sm-proof">
                                        <div>
                                            <strong>2500+</strong>
                                            <span>Engaged and counting</span>
                                        </div>
                                        <ul className="sm-proof-icons" aria-label="Platforms we manage">
                                            {platforms.map(({ name, Icon }) => (
                                                <li key={name} title={name}>
                                                    <Icon />
                                                    <span className="visually-hidden">{name}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>

                                {/* Stack of real client posts */}
                                <div className="sm-feed" aria-hidden="true">
                                    {feedPosts.map((post, i) => (
                                        <article key={post!.alt} className={`sm-post sm-post-${i + 1}`}>
                                            <header>
                                                <i />
                                                <b>liro.studios</b>
                                            </header>
                                            <div className="sm-post-media">
                                                <Image src={post!.src} alt="" className="sd-img-cover" sizes="(max-width: 767px) 60vw, 320px" priority={i === 1} />
                                            </div>
                                            <footer>
                                                <span><Heart /><MessageCircle /><Send /></span>
                                                <Bookmark />
                                            </footer>
                                            <p>{post!.tags}</p>
                                        </article>
                                    ))}
                                    <span className="sm-chip sm-chip-1"><TrendingUp /> Organic growth</span>
                                    <span className="sm-chip sm-chip-2"><Megaphone /> Paid social</span>
                                    <span className="sm-chip sm-chip-3"><Sparkles /> Community care</span>
                                </div>
                            </div>
                        </section>

                        {/* ---------- Platforms ---------- */}
                        <section className="sd-section sm-platforms-section" aria-labelledby="sm-platforms">
                            <div className="sd-container">
                                <SectionHead
                                    eyebrow="Where we show up"
                                    title={<span id="sm-platforms">Every platform, <span className="sd-gradient-text">one voice</span></span>}
                                    text="Each channel gets content made for how people use it, while your brand sounds the same everywhere."
                                />
                                <ul className="sm-platforms">
                                    {platforms.map(({ name, text, Icon }, i) => (
                                        <li key={name} className="tp_fade_anim" data-delay={`.${i + 2}`}>
                                            <span className="sm-platform-icon"><Icon /></span>
                                            <h3 className="sd-h3">{name}</h3>
                                            <p className="sd-text">{text}</p>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </section>

                        {/* ---------- Services ---------- */}
                        <section className="sd-section" aria-labelledby="sm-services">
                            <div className="sd-container">
                                <SectionHead
                                    eyebrow="What we do"
                                    title={<span id="sm-services">Everything social, <span className="sd-gradient-text">handled</span></span>}
                                    text="Strategy, content, community and ads under one roof, so every post works toward the same goal."
                                />
                                <div className="sd-hgrid">
                                    {services.map((s, i) => (
                                        <HoverImageCard key={s.title} index={i} title={s.title} text={s.text} image={s.image} alt={s.alt} delay={`.${(i % 3) + 2}`} />
                                    ))}
                                </div>
                            </div>
                        </section>

                        {/* ---------- How we grow your audience ---------- */}
                        <section className="sd-section" id="process" aria-labelledby="sm-process">
                            <div className="sd-container">
                                <SectionHead
                                    eyebrow="How we work"
                                    title={<span id="sm-process">How we grow <span className="sd-gradient-text">your audience</span></span>}
                                    text="A simple, repeatable rhythm that compounds month after month."
                                />
                                <ol className="sm-steps">
                                    {steps.map(({ Icon, title, text }, i) => (
                                        <li key={title} className="tp_fade_anim" data-delay={`.${i + 2}`}>
                                            <span className="sm-step-top">
                                                <span className="sm-step-icon"><Icon /></span>
                                                <span className="sm-step-num">{String(i + 1).padStart(2, '0')}</span>
                                            </span>
                                            <h3 className="sd-h3">{title}</h3>
                                            <p className="sd-text">{text}</p>
                                        </li>
                                    ))}
                                </ol>
                                <div className="sm-inline-cta tp_fade_anim">
                                    <p>Not sure where to start? We&apos;ll review your profiles and suggest three quick wins.</p>
                                    <Link className="sd-btn sd-btn-primary" href="/contact">
                                        Get a free social audit <ArrowUpRight />
                                    </Link>
                                </div>
                            </div>
                        </section>

                        {/* ---------- Campaigns ---------- */}
                        <section className="sd-section" id="campaigns" aria-labelledby="sm-campaigns">
                            <div className="sd-container">
                                <SectionHead
                                    eyebrow="Recent work"
                                    title={<span id="sm-campaigns">Campaigns we&apos;ve <span className="sd-gradient-text">launched</span></span>}
                                    text="A few of the brands we've built and grown on social."
                                />
                                <ul className="sm-campaigns">
                                    {campaigns.map((c, i) => (
                                        <li key={c.title} className="tp_fade_anim" data-delay={`.${(i % 2) + 2}`}>
                                            <Link href={c.link} className="sm-campaign">
                                                <div className="sm-campaign-media">
                                                    <Image src={c.image} alt={c.title} className="sd-img-cover" sizes="(max-width: 767px) 100vw, 600px" />
                                                </div>
                                                <div className="sm-campaign-body">
                                                    <div>
                                                        <ul className="sm-tags">
                                                            {c.tags.map((t) => <li key={t}>{t}</li>)}
                                                        </ul>
                                                        <h3>{c.title}</h3>
                                                    </div>
                                                    <span className="sm-campaign-arrow" aria-hidden="true"><ArrowUpRight /></span>
                                                </div>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </section>

                        {/* ---------- CTA ---------- */}
                        <section className="sd-section">
                            <div className="sd-container">
                                <div className="sd-cta tp_fade_anim">
                                    <span className="sd-pill">Social Media Marketing</span>
                                    <h2 className="sd-h2" style={{ marginTop: 24 }}>Let&apos;s make your brand the one people follow.</h2>
                                    <p className="sd-lead">Tell us about your brand and goals. We&apos;ll come back with a plan for your platforms.</p>
                                    <div className="sd-actions">
                                        <Link className="sd-btn sd-btn-primary" href="/contact">
                                            Start a project <ArrowUpRight />
                                        </Link>
                                        <Link className="sd-btn sd-btn-ghost" href="/service">
                                            All services
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <ExploreServices currentPath={PATH} />
                    </main>
                    <MainFooter />
                </div>
            </div>
        </>
    );
};

export default SocialMediaMarketingPage;
