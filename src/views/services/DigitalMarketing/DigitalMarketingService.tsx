"use client";
/**
 * Digital Marketing service page (rebuilt Dec 2026).
 * Hero with one campaign in every placement → one customer's journey through the four
 * channels → ad budget calculator → how we work → ad creatives → CTA.
 */
import Link from 'next/link';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from 'lucide-react';
import { fadeAnimation } from '@/hooks/useGsapAnimation';
import { useCursorAndBackground } from '@/hooks/useCursorAndBackground';
import useScrollSmooth from '@/hooks/useScrollSmooth';
import BackToTop from '@/components/shared/BackToTop/BackToTop';
import HomeMainHeader from '@/layouts/headers/HomeMainHeader';
import MainFooter from '@/layouts/footers/MainFooter';
import ServiceFaq from '@/components/service/ServiceFaq/ServiceFaq';
import ExploreServices from '@/components/service/ExploreServices/ExploreServices';
import { SectionHead } from '@/components/service/ServiceDetail/ServiceSections';
import DigitalMarketingHero from '@/components/service/DigitalMarketingService/DigitalMarketingHero';
import CustomerJourney from '@/components/service/DigitalMarketingService/CustomerJourney';
import BudgetCalculator from '@/components/service/DigitalMarketingService/BudgetCalculator';
import MarketingProcess from '@/components/service/DigitalMarketingService/MarketingProcess';
import WorkIndex from '@/components/service/DigitalMarketingService/WorkIndex';
import '@/components/service/SocialMediaMarketing/social-marketing.scss';
import '@/components/service/DigitalMarketingService/digital-marketing.scss';

const DigitalMarketingService = () => {
    useCursorAndBackground({ customClass: 'tp-magic-cursor' });
    useScrollSmooth();

    useGSAP(() => {
        const timer = setTimeout(() => fadeAnimation(), 100);
        return () => clearTimeout(timer);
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
                    <main id="main" className="sd-page mk-page">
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

                        <section className="sd-section" id="calculator" aria-labelledby="mk-calc">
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
                                <MarketingProcess />
                            </div>
                        </section>

                        <section className="sd-section" id="creatives" aria-labelledby="mk-ads">
                            <div className="sd-container">
                                <SectionHead
                                    eyebrow="Recent work"
                                    title={<span id="mk-ads">Creatives that <span className="sd-gradient-text">stop the scroll</span></span>}
                                    text="Brand and campaign visuals our own team made for clients."
                                />
                                <WorkIndex />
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
                                        <Link className="sd-btn sd-btn-ghost" href="/services">
                                            All services
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <ServiceFaq path="/services/digital-marketing" />
                        <ExploreServices currentPath="/services/digital-marketing" />
                    </main>
                    <MainFooter />
                </div>
            </div>
        </>
    );
};

export default DigitalMarketingService;
