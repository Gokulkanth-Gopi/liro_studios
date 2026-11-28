"use client";
import Image from 'next/image';
import { Search, Megaphone, Repeat, Palette, Crosshair, Wallet } from 'lucide-react';
import { ServicePageData } from '@/data/servicePagesData';
import { Crumb, HeroActions, SectionHead, ProcessSection, RelatedServices, CtaBand } from '../ServiceSections';

const icons = [Search, Megaphone, Repeat, Palette, Crosshair, Wallet];

/** Ad Marketing — centred headline over a glowing horizon arc, glow cards. */
const ArcLayout = ({ page }: { page: ServicePageData }) => (
    <>
        <section className="sd-arc-hero">
            <div className="sd-container">
                <Crumb page={page} />
                <div className="tp_fade_anim" data-delay=".2">
                    <span className="sd-pill">{page.overview.subtitle}</span>
                    <h1 className="sd-h1">{page.overview.title}</h1>
                    <p className="sd-lead">{page.overview.intro}</p>
                </div>
                <div className="tp_fade_anim" data-delay=".4">
                    <HeroActions page={page} />
                </div>
            </div>
            <div className="sd-arc" aria-hidden="true" />
            <div className="sd-container">
                <div className="sd-stats tp_fade_anim" data-delay=".5">
                    {page.overview.highlights.map((h) => (
                        <div key={h.label}>
                            <small>{h.label}</small>
                            <strong>{h.value}</strong>
                        </div>
                    ))}
                </div>
            </div>
        </section>

        <section className="sd-section">
            <div className="sd-container">
                <SectionHead eyebrow="What we run" title={<>Campaigns that <span className="sd-gradient-text">pay back</span></>} text={page.tagline} />
                <div className="sd-glow-cards">
                    {page.offerings.map((o, i) => {
                        const Icon = icons[i % icons.length] ?? icons[0]!;
                        return (
                            <div key={o.title} className="sd-glow-card tp_fade_anim" data-delay={`.${(i % 3) + 2}`}>
                                <span className="sd-glow-icon"><Icon /></span>
                                <h3 className="sd-h3">{o.title}</h3>
                                <p className="sd-text">{o.text}</p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>

        <section className="sd-section" style={{ paddingTop: 0 }}>
            <div className="sd-container">
                <div className="sd-split">
                    <div className="sd-split-media tp_fade_anim">
                        <Image className="sd-img-cover" src={page.processIntro.image} alt={page.processIntro.imageAlt} sizes="(max-width: 991px) 100vw, 600px" />
                    </div>
                    <div className="tp_fade_anim" data-delay=".3">
                        <span className="sd-eyebrow">Why it works</span>
                        <h2 className="sd-h2">Creative and data, tested every week</h2>
                        <p className="sd-lead" style={{ marginTop: 22 }}>{page.processIntro.text}</p>
                    </div>
                </div>
            </div>
        </section>

        <ProcessSection page={page} variant="columns" />
        <CtaBand page={page} />
        <RelatedServices page={page} />
    </>
);

export default ArcLayout;
