"use client";
/**
 * Social Media Marketing service page (rebuilt Dec 2026).
 * Same shell and design system (sd-*) as the other service pages:
 * hero with a 3D wall of client posts → platform previews → services →
 * how we grow your audience → client work → CTA → explore more services.
 */
import Image from 'next/image';
import Link from 'next/link';
import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Users, PenLine, CalendarDays, BarChart3 } from 'lucide-react';
import { fadeAnimation } from '@/hooks/useGsapAnimation';
import { useCursorAndBackground } from '@/hooks/useCursorAndBackground';
import useScrollSmooth from '@/hooks/useScrollSmooth';
import BackToTop from '@/components/shared/BackToTop/BackToTop';
import HomeMainHeader from '@/layouts/headers/HomeMainHeader';
import MainFooter from '@/layouts/footers/MainFooter';
import ServiceFaq from '@/components/service/ServiceFaq/ServiceFaq';
import ExploreServices from '@/components/service/ExploreServices/ExploreServices';
import { SectionHead } from '@/components/service/ServiceDetail/ServiceSections';
import { featuredProjects } from '@/data/featuredProjects';
import FeedWall from './FeedWall';
import PlatformPreview, { platforms } from './PlatformPreview';
import ServiceScenes from './ServiceScenes';
import './social-marketing.scss';

const PATH = '/services/social-media-marketing';

const steps = [
    { Icon: Users, title: 'Listen', text: 'We audit your profiles, competitors and audience to find where you can win.' },
    { Icon: CalendarDays, title: 'Plan', text: 'Content pillars, a posting calendar and campaign moments, agreed with you.' },
    { Icon: PenLine, title: 'Create & publish', text: 'Our team shoots, designs, writes and schedules every post on time.' },
    { Icon: BarChart3, title: 'Engage & improve', text: 'We reply, measure, report monthly and double down on what performs.' },
];

// Six clients for the work grid, chosen so neighbouring colours differ
const work = ['Event Stories', "Vedhu's Organic", 'Youth Republic Party', 'Ragaa', 'NextGen Robotics Academy', 'Hastham Naturals']
    .map((title) => featuredProjects.find((p) => p.title === title))
    .filter((p) => p !== undefined);

const scrollToId = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const smoother = ScrollSmoother.get();
    if (!smoother) return;
    e.preventDefault();
    smoother.scrollTo(`#${id}`, true, 'top 90px');
};

const SocialMediaMarketingPage = () => {
    useCursorAndBackground();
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
            <div id="magic-cursor" className="cursor-bg-red-2">
                <div id="ball"></div>
            </div>
            <BackToTop />
            <HomeMainHeader />

            <div id="smooth-wrapper">
                <div id="smooth-content">
                    <main id="main" className="sd-page sm-page">
                        {/* ---------- Hero ---------- */}
                        <section className="sm-hero" aria-labelledby="sm-title">
                            <div className="sd-container sm-hero-grid">
                                <div className="sm-hero-copy">
                                    <nav className="sd-crumb" aria-label="Breadcrumb">
                                        <Link href="/services">Our Services</Link> / <span>Social Media Marketing</span>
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
                                            See our clients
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

                                <FeedWall />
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
                                <PlatformPreview />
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
                                <ServiceScenes />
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
                                <ol className="sm-steps" ref={stepsRef}>
                                    {steps.map(({ Icon, title, text }) => (
                                        <li key={title}>
                                            <span className="sm-step-icon"><Icon /></span>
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
                                    title={<span id="sm-campaigns">Brands we&apos;ve <span className="sd-gradient-text">worked with</span></span>}
                                    text="A few of the clients whose look and story we have shaped."
                                />
                                <ul className="sm-work">
                                    {work.map((c) => (
                                        <li key={c.id}>
                                            <Link href={c.link ?? '/services/branding'} className="sm-work-card">
                                                <span className="sm-work-media">
                                                    <Image src={c.image!} alt={`${c.title} brand visual by Liro Studios`} className="sd-img-cover" sizes="(max-width: 767px) 46vw, 390px" />
                                                </span>
                                                <span className="sm-work-body">
                                                    <span><b>{c.title}</b><small>{c.categories?.join(', ')}</small></span>
                                                    <ArrowUpRight />
                                                </span>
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
                                        <Link className="sd-btn sd-btn-ghost" href="/services">
                                            All services
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <ServiceFaq path={PATH} />
                        <ExploreServices currentPath={PATH} />
                    </main>
                    <MainFooter />
                </div>
            </div>
        </>
    );
};

export default SocialMediaMarketingPage;
