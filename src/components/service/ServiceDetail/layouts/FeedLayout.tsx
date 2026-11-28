"use client";
import Image from 'next/image';
import { Heart, MessageCircle, Send, Bookmark, TrendingUp, Users, Sparkles } from 'lucide-react';
import { ServicePageData } from '@/data/servicePagesData';
import { Crumb, HeroActions, SectionHead, ProcessSection, RelatedServices, CtaBand } from '../ServiceSections';

const chipIcons = [TrendingUp, Users, Sparkles];

/** Social Media Optimization — phone mock-up with floating chips, post cards. */
const FeedLayout = ({ page }: { page: ServicePageData }) => (
    <>
        <section className="sd-feed-hero">
            <div className="sd-container">
                <div className="sd-feed-grid">
                    <div>
                        <Crumb page={page} />
                        <div className="tp_fade_anim" data-delay=".2">
                            <span className="sd-eyebrow">{page.overview.subtitle}</span>
                            <h1 className="sd-h1">{page.overview.title}</h1>
                            <p className="sd-lead" style={{ marginTop: 26 }}>{page.overview.intro}</p>
                        </div>
                        <div className="tp_fade_anim" data-delay=".4">
                            <HeroActions page={page} />
                        </div>
                    </div>

                    <div className="sd-phone-wrap tp_fade_anim" data-delay=".3">
                        {page.overview.highlights.slice(0, 3).map((h, i) => {
                            const Icon = chipIcons[i] ?? Sparkles;
                            return (
                                <div key={h.label} className={`sd-chip sd-chip-${i + 1}`}>
                                    <span className="sd-chip-icon"><Icon /></span>
                                    <span><small>{h.label}</small>{h.value}</span>
                                </div>
                            );
                        })}
                        <div className="sd-phone">
                            <div className="sd-phone-screen">
                                <Image className="sd-img-cover" src={page.processIntro.image} alt={page.processIntro.imageAlt} priority sizes="300px" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>


        <section className="sd-section">
            <div className="sd-container">
                <SectionHead eyebrow="What we optimize" title={<>Built to be <span className="sd-gradient-text">seen</span></>} text={`${page.tagline} Swipe through what's included.`} />
                <div className="sd-posts" tabIndex={0} aria-label="Services included, scroll horizontally">
                    {page.offerings.map((o, i) => (
                        <article key={o.title} className="sd-post">
                            <div className="sd-post-head">
                                <i aria-hidden="true" />
                                <div>
                                    <b>liro.studios</b>
                                    <span>Service {String(i + 1).padStart(2, '0')}</span>
                                </div>
                            </div>
                            <div className="sd-post-body">
                                <h3 className="sd-h3">{o.title}</h3>
                            </div>
                            <div className="sd-post-actions" aria-hidden="true">
                                <Heart /><MessageCircle /><Send /><Bookmark />
                            </div>
                            <p className="sd-text">{o.text}</p>
                        </article>
                    ))}
                </div>
            </div>
        </section>

        <ProcessSection page={page} variant="columns" />
        <CtaBand page={page} />
        <RelatedServices page={page} />
    </>
);

export default FeedLayout;
