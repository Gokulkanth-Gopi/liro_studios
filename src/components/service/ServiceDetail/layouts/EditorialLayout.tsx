"use client";
import Image from 'next/image';
import { ServicePageData } from '@/data/servicePagesData';
import { Crumb, HeroActions, SectionHead, ProcessSection, RelatedServices, CtaBand } from '../ServiceSections';
import { contentWork } from '@/data/showcaseData';

/** Content Production — giant background word, card fan, editorial list. */
const EditorialLayout = ({ page }: { page: ServicePageData }) => (
    <>
        <section className="sd-editorial-hero">
            <span className="sd-bgword" aria-hidden="true" data-word={page.bgWord} />
            <div className="sd-container">
                <Crumb page={page} />
                <div className="sd-editorial-grid">
                    <div className="tp_fade_anim" data-delay=".2">
                        <span className="sd-eyebrow">{page.overview.subtitle}</span>
                        <h1 className="sd-h1">{page.overview.title}</h1>
                    </div>
                    <div className="tp_fade_anim" data-delay=".4">
                        <p className="sd-lead">{page.overview.intro}</p>
                        <HeroActions page={page} />
                    </div>
                </div>

                <div className="sd-fan tp_fade_anim" data-delay=".5">
                    <div className="sd-fan-card">
                        <Image className="sd-img-cover" src={page.banner.image} alt={page.banner.alt} priority sizes="(max-width: 767px) 90vw, 380px" />
                    </div>
                    <div className="sd-fan-card sd-fan-text">
                        <span className="sd-eyebrow" style={{ color: '#9fe3f3' }}>At a glance</span>
                        <dl>
                            {page.overview.highlights.map((h) => (
                                <div key={h.label}>
                                    <dt>{h.label}</dt>
                                    <dd>{h.value}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                    <div className="sd-fan-card">
                        <Image className="sd-img-cover" src={page.processIntro.image} alt={page.processIntro.imageAlt} sizes="(max-width: 767px) 90vw, 380px" />
                    </div>
                </div>
            </div>
        </section>

        {/* Recent work (static grid; the scrolling phone lives on the Digital Marketing page) */}
        <section className="sd-section">
            <div className="sd-container">
                <SectionHead
                    eyebrow="Content in action"
                    title={<>Content made for <span className="sd-gradient-text">every screen</span></>}
                    text="Campaign visuals, mockups and print we've produced, from billboards to app screens."
                />
                <ul className="sd-workgrid">
                    {contentWork.slice(0, 6).map((w, i) => (
                        <li key={w.alt} className="tp_fade_anim" data-delay={`.${(i % 3) + 2}`}>
                            <figure>
                                <Image className="sd-img-cover" src={w.src} alt={w.alt} sizes="(max-width: 767px) 100vw, (max-width: 1199px) 50vw, 400px" />
                                <figcaption>
                                    <b>{w.alt}</b>
                                    <span>{w.tags}</span>
                                </figcaption>
                            </figure>
                        </li>
                    ))}
                </ul>
            </div>
        </section>

        <section className="sd-section">
            <div className="sd-container">
                <SectionHead eyebrow="What we make" title={<>Everything your <span className="sd-gradient-text">story</span> needs</>} text={page.tagline} />
                <ol className="sd-editorial-list">
                    {page.offerings.map((o, i) => (
                        <li key={o.title} className="tp_fade_anim">
                            <span className="sd-num">{String(i + 1).padStart(2, '0')}</span>
                            <h3 className="sd-h3">{o.title}</h3>
                            <p className="sd-text">{o.text}</p>
                        </li>
                    ))}
                </ol>
            </div>
        </section>

        <ProcessSection page={page} variant="columns" />
        <CtaBand page={page} />
        <RelatedServices page={page} />
    </>
);

export default EditorialLayout;
