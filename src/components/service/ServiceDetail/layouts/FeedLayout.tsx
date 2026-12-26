"use client";
import Image from 'next/image';
import { Heart, MessageCircle, Send, Bookmark, TrendingUp, Users, Sparkles, Eye, UserPlus, MousePointerClick } from 'lucide-react';
import { marketingWork } from '@/data/showcaseData';
import { ServicePageData } from '@/data/servicePagesData';
import { Crumb, HeroActions, SectionHead, ProcessSection, RelatedServices, CtaBand } from '../ServiceSections';

const chipIcons = [TrendingUp, Users, Sparkles];

/* Sample report: illustrative figures, clearly labelled as such on the page */
const reportKpis = [
    { icon: Eye, label: 'Reach', value: '48.2K', delta: '+32%' },
    { icon: Heart, label: 'Engagement rate', value: '6.4%', delta: '+1.8 pts' },
    { icon: UserPlus, label: 'New followers', value: '1,240', delta: '+27%' },
    { icon: MousePointerClick, label: 'Profile visits', value: '9,870', delta: '+41%' },
];
const reportWeeks = [42, 55, 61, 78];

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
                <div className="sd-posts" tabIndex={0} role="group" aria-label="Services included, scroll horizontally">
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

        {/* Real client posts */}
        <section className="sd-section">
            <div className="sd-container">
                <SectionHead
                    eyebrow="On the feed"
                    title={<>Posts we&apos;ve <span className="sd-gradient-text">created</span> for clients</>}
                    text="A selection of posts and campaign creatives from brands we work with."
                />
                <ul className="sd-ig-grid">
                    {marketingWork.slice(0, 9).map((p) => (
                        <li key={p.alt}>
                            <Image className="sd-img-cover" src={p.src} alt={p.alt} sizes="(max-width: 767px) 33vw, 380px" />
                            <span className="sd-ig-tags" aria-hidden="true">{p.tags}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </section>

        {/* What the monthly report looks like */}
        <section className="sd-section">
            <div className="sd-container">
                <div className="sd-report-grid">
                    <SectionHead
                        eyebrow="Monthly reporting"
                        title={<>Know exactly what <span className="sd-gradient-text">grew</span></>}
                        text="Every month you get a clear report: reach, engagement, follower growth and the posts that worked, with what we will do next."
                    />
                    <div className="sd-report tp_fade_anim" data-delay=".3">
                        <div className="sd-report-top">
                            <b>Monthly social report</b>
                            <span className="sd-report-badge">Sample</span>
                        </div>
                        <div className="sd-report-kpis">
                            {reportKpis.map((k) => (
                                <div key={k.label}>
                                    <k.icon aria-hidden="true" />
                                    <small>{k.label}</small>
                                    <strong>{k.value}</strong>
                                    <em>{k.delta}</em>
                                </div>
                            ))}
                        </div>
                        <div className="sd-report-chart" aria-hidden="true">
                            {reportWeeks.map((h, i) => (
                                // eslint-disable-next-line react/no-array-index-key
                                <div key={i}>
                                    <i style={{ height: `${h}%` }} />
                                    <span>Week {i + 1}</span>
                                </div>
                            ))}
                        </div>
                        <p className="sd-report-note">Illustrative figures. Your report uses your own account data.</p>
                    </div>
                </div>
            </div>
        </section>

        <ProcessSection page={page} variant="columns" />
        <CtaBand page={page} />
        <RelatedServices page={page} />
    </>
);

export default FeedLayout;
