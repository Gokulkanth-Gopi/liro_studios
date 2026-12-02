"use client";
import Image from 'next/image';
import { ServicePageData } from '@/data/servicePagesData';
import { Crumb, HeroActions, SectionHead, ProcessSection, RelatedServices, CtaBand } from '../ServiceSections';
import PhotoTicketSlider from '../PhotoTicketSlider';

/** Photography & Videography — full-bleed cinematic hero, film strip, diptych. */
const GalleryLayout = ({ page }: { page: ServicePageData }) => (
    <>
        <section className="sd-gallery-hero">
            <div className="sd-gallery-bg">
                <Image className="sd-img-cover" src={page.banner.image} alt={page.banner.alt} priority sizes="100vw" />
            </div>
            <span className="sd-rec" aria-hidden="true">REC</span>
            <div className="sd-container">
                <Crumb page={page} />
                <div className="sd-gallery-grid">
                    <div className="tp_fade_anim" data-delay=".2">
                        <span className="sd-eyebrow">{page.overview.subtitle}</span>
                        <h1 className="sd-h1">{page.overview.title}</h1>
                    </div>
                    <div className="tp_fade_anim" data-delay=".4">
                        <p className="sd-lead">{page.overview.intro}</p>
                        <HeroActions page={page} secondary="How a shoot works" />
                    </div>
                </div>
            </div>
        </section>

        <section className="sd-section sd-filmroll-section">
            <div className="sd-container">
                <SectionHead eyebrow="What we shoot" title={<>Every format, <em style={{ fontFamily: 'var(--font-playfair-display), serif', fontWeight: 500 }}>one crew</em></>} text={page.tagline} />
            </div>
            {/* Full-width film roll that scrolls on its own; hover or focus pauses it */}
            <div className="sd-filmroll" tabIndex={0} aria-label="Services included. Hover or focus to pause.">
                <div className="sd-filmroll-track">
                    {[0, 1].map((copy) =>
                        page.offerings.map((o, i) => (
                            <div key={`${copy}-${o.title}`} className="sd-frame" aria-hidden={copy === 1}>
                                <span className="sd-frame-num">{String(i + 1).padStart(2, '0')}</span>
                                <div>
                                    <h3 className="sd-h3">{o.title}</h3>
                                    <p className="sd-text">{o.text}</p>
                                </div>
                            </div>
                        )),
                    )}
                </div>
            </div>
        </section>

        <PhotoTicketSlider />

        <section className="sd-section">
            <div className="sd-container">
                <div className="sd-diptych">
                    <figure className="tp_fade_anim">
                        <div className="sd-diptych-media">
                            <Image className="sd-img-cover" src={page.processIntro.image} alt={page.processIntro.imageAlt} sizes="(max-width: 767px) 100vw, 700px" />
                        </div>
                        <figcaption>On set — lighting, direction and styling handled by our crew.</figcaption>
                    </figure>
                    <figure className="tp_fade_anim" data-delay=".3">
                        <div className="sd-diptych-media">
                            <Image className="sd-img-cover" src={page.banner.image} alt="" sizes="(max-width: 767px) 100vw, 500px" />
                        </div>
                        <figcaption>In the edit — colour, sound and delivery in every format.</figcaption>
                    </figure>
                </div>
            </div>
        </section>

        <ProcessSection page={page} variant="timeline" />
        <CtaBand page={page} />
        <RelatedServices page={page} />
    </>
);

export default GalleryLayout;
