"use client";
import { ServicePageData } from '@/data/servicePagesData';
import { Crumb, HeroActions, SectionHead, ProcessSection, RelatedServices, CtaBand, HoverImageCard } from '../ServiceSections';
import SiteWindow from '@/components/service/WebDesign/SiteWindow';
import SiteShowcase from '@/components/service/WebDesign/SiteShowcase';
import '@/components/service/WebDesign/web-design.scss';

/** Web Design — this website going from wireframe to live, then a closer look at it. */
const BrowserLayout = ({ page }: { page: ServicePageData }) => (
    <>
        <section className="wd-hero">
            <div className="sd-container">
                <div className="wd-copy">
                    <Crumb page={page} />
                    <div className="tp_fade_anim" data-delay=".2">
                        <h1 className="sd-h1">{page.overview.title}</h1>
                        <p className="sd-lead">{page.overview.intro}</p>
                    </div>
                    <div className="tp_fade_anim" data-delay=".4">
                        <HeroActions page={page} />
                    </div>
                </div>
                <SiteWindow />
            </div>
        </section>

        <section className="sd-section">
            <div className="sd-container">
                <SectionHead eyebrow="Our own website" title={<>You are already <span className="sd-gradient-text">using our work</span></>} text="We designed and built this site ourselves. Here is what is inside it." />
                <SiteShowcase />
            </div>
        </section>

        <section className="sd-section">
            <div className="sd-container">
                <SectionHead eyebrow="What we build" title={<>Design and code, <span className="sd-gradient-text">in sync</span></>} text={page.tagline} />
                <div className="sd-hgrid">
                    {page.offerings.map((o, i) => (
                        <HoverImageCard
                            key={o.title}
                            index={i}
                            title={o.title}
                            text={o.text}
                            image={page.offeringImages?.[i]?.image}
                            alt={page.offeringImages?.[i]?.alt}
                            delay={`.${(i % 3) + 2}`}
                        />
                    ))}
                </div>
            </div>
        </section>

        <ProcessSection page={page} variant="columns" />
        <CtaBand page={page} />
        <RelatedServices page={page} />
    </>
);

export default BrowserLayout;
