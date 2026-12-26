"use client";
import Image from 'next/image';
import { ServicePageData } from '@/data/servicePagesData';
import FormatFrames from '@/components/service/ContentProduction/FormatFrames';
import FilmStrip from '@/components/service/ContentProduction/FilmStrip';
import { Crumb, HeroActions, SectionHead, RelatedServices, CtaBand } from '../ServiceSections';
import studio from '../../../../../public/assets/img/content-production/studio.webp';
import '@/components/service/ContentProduction/content-production.scss';

/** Content Production: one shoot followed from the studio to every format. */
const EditorialLayout = ({ page }: { page: ServicePageData }) => (
    <>
        <section className="cp-hero">
            <div className="cp-hero-photo">
                <Image src={studio} alt="Studio set with a camera filming a glossy 3D Liro Studios logo" className="sd-img-cover" priority sizes="100vw" />
            </div>
            <div className="sd-container">
                <Crumb page={page} />
                <div className="cp-hero-copy tp_fade_anim" data-delay=".2">
                    <span className="sd-eyebrow">{page.overview.subtitle}</span>
                    <h1 className="sd-h1">{page.overview.title}</h1>
                    <p className="sd-lead">{page.overview.intro}</p>
                    <HeroActions page={page} />
                </div>
                <dl className="cp-glance">
                    {page.overview.highlights.map((h) => (
                        <div key={h.label}>
                            <dt>{h.label}</dt>
                            <dd>{h.value}</dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>

        <section className="sd-section">
            <div className="sd-container">
                <SectionHead
                    eyebrow="One shoot, many pieces"
                    title={<>Shot once, <span className="sd-gradient-text">framed for every screen</span></>}
                    text="We plan each frame before the camera rolls, so a single shoot fills your website, feed and inbox."
                />
                <FormatFrames />
            </div>
        </section>

        <FilmStrip
            items={page.offerings}
            head={<SectionHead eyebrow="What we make" title={<>Everything your <span className="sd-gradient-text">story</span> needs</>} text={page.tagline} />}
        />

        <section className="sd-section" id="process" aria-labelledby="cp-process">
            <div className="sd-container cp-process">
                <div className="tp_fade_anim">
                    <span className="sd-eyebrow">How we work</span>
                    <h2 className="sd-h2" id="cp-process">From idea <span className="sd-gradient-text">to final cut</span></h2>
                    <p className="sd-lead">{page.processIntro.text}</p>
                </div>
                <div className="cp-slate tp_fade_anim" data-delay=".3">
                    <span className="cp-clap" aria-hidden="true" />
                    <ol>
                        {page.process.map((s, i) => (
                            <li key={s.title}>
                                <span>Scene<b>{i + 1}</b></span>
                                <div>
                                    <h3 className="sd-h3">{s.title}</h3>
                                    <p>{s.text}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>
        </section>

        <CtaBand page={page} />
        <RelatedServices page={page} />
    </>
);

export default EditorialLayout;
