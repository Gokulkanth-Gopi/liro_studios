"use client";
import Link from 'next/link';
import Image, { StaticImageData } from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { ServicePageData } from '@/data/servicePagesData';
import ServiceFaq from '@/components/service/ServiceFaq/ServiceFaq';
import ExploreServices from '@/components/service/ExploreServices/ExploreServices';

/* Sections shared by the individual service page layouts. */

type Props = { page: ServicePageData };

export const Crumb = ({ page }: Props) => (
    <nav className="sd-crumb" aria-label="Breadcrumb">
        <Link href="/services">Our Services</Link> / <span>{page.name}</span>
    </nav>
);

export const HeroActions = ({ page, secondary = 'See our process' }: Props & { secondary?: string }) => (
    <div className="sd-actions">
        <Link className="sd-btn sd-btn-primary" href="/contact" aria-label={`${page.overview.ctaLabel} - contact Liro Studios about ${page.name}`}>
            {page.overview.ctaLabel} <ArrowUpRight />
        </Link>
        <a
            className="sd-btn sd-btn-ghost"
            href="#process"
            onClick={(e) => {
                // The page uses ScrollSmoother, so native anchor jumps don't work
                const smoother = ScrollSmoother.get();
                if (smoother) {
                    e.preventDefault();
                    smoother.scrollTo('#process', true, 'top 80px');
                }
            }}
        >
            {secondary}
        </a>
    </div>
);

export const SectionHead = ({ eyebrow, title, text }: { eyebrow: string; title: React.ReactNode; text?: string }) => (
    <div className="sd-head">
        <div className="tp_fade_anim">
            <span className="sd-eyebrow">{eyebrow}</span>
            <h2 className="sd-h2">{title}</h2>
        </div>
        {text && <p className="sd-lead tp_fade_anim" data-delay=".3">{text}</p>}
    </div>
);

type ProcessVariant = 'columns' | 'timeline' | 'path';

export const ProcessSection = ({ page, variant = 'columns' }: Props & { variant?: ProcessVariant }) => (
    <section className="sd-section" id="process" aria-labelledby={`${page.slug}-process`}>
        <div className="sd-container">
            <div className="sd-head">
                <div className="tp_fade_anim">
                    <span className="sd-eyebrow">How we work</span>
                    <h2 className="sd-h2" id={`${page.slug}-process`}>Our {page.name.toLowerCase()} process</h2>
                </div>
                <p className="sd-lead tp_fade_anim" data-delay=".3">{page.processIntro.text}</p>
            </div>

            {variant === 'columns' && (
                <ol className="sd-process-cols">
                    {page.process.map((step, i) => (
                        <li key={step.title} className="tp_fade_anim" data-delay={`.${i + 2}`}>
                            <span className="sd-step-num">STEP {String(i + 1).padStart(2, '0')}</span>
                            <h3 className="sd-h3">{step.title}</h3>
                            <p className="sd-text">{step.text}</p>
                        </li>
                    ))}
                </ol>
            )}

            {variant === 'timeline' && (
                <ol className="sd-timeline">
                    {page.process.map((step, i) => (
                        <li key={step.title} className="tp_fade_anim">
                            <span className="sd-timeline-dot">{String(i + 1).padStart(2, '0')}</span>
                            <h3 className="sd-h3">{step.title}</h3>
                            <p className="sd-text">{step.text}</p>
                        </li>
                    ))}
                </ol>
            )}

            {variant === 'path' && (
                <div className="sd-path">
                    <svg className="sd-path-line" viewBox="0 0 1000 800" preserveAspectRatio="none" aria-hidden="true">
                        <defs>
                            <linearGradient id="sdPathGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0" stopColor="#69c45b" />
                                <stop offset="1" stopColor="#70c6e1" />
                            </linearGradient>
                        </defs>
                        <path d="M460 40 C 700 40, 760 160, 540 230 S 300 360, 540 430 S 760 560, 540 630 S 300 760, 460 790" />
                    </svg>
                    <ol>
                        {page.process.map((step, i) => (
                            <li key={step.title} className="tp_fade_anim">
                                <span className="sd-path-node" aria-hidden="true" />
                                <span className="sd-step-num">Step {i + 1}</span>
                                <h3 className="sd-h3">{step.title}</h3>
                                <p className="sd-text">{step.text}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            )}
        </div>
    </section>
);

/** Questions and answers, then every other service. Shared with the custom service pages. */
export const RelatedServices = ({ page }: Props) => (
    <>
        <ServiceFaq path={page.path} />
        <ExploreServices currentPath={page.path} />
    </>
);

/**
 * Offering card that reveals a photo on hover.
 * On touch screens the photo is shown as a header image instead.
 */
export const HoverImageCard = ({
    index,
    title,
    text,
    image,
    alt,
    icon,
    delay,
}: {
    index: number;
    title: string;
    text: string;
    image?: StaticImageData;
    alt?: string;
    icon?: React.ReactNode;
    delay?: string;
}) => (
    <article className={image ? 'sd-hcard tp_fade_anim has-media' : 'sd-hcard tp_fade_anim'} data-delay={delay}>
        {image && (
            <div className="sd-hcard-media">
                <Image src={image} alt={alt ?? ''} className="sd-img-cover" sizes="(max-width: 767px) 100vw, (max-width: 1199px) 50vw, 400px" />
            </div>
        )}
        <div className="sd-hcard-body">
            <div className="sd-hcard-top">
                {icon ?? <span className="sd-hcard-num">{String(index + 1).padStart(2, '0')}</span>}
            </div>
            <h3 className="sd-h3">{title}</h3>
            <p className="sd-text">{text}</p>
        </div>
    </article>
);

export const CtaBand = ({ page }: Props) => (
    <section className="sd-section">
        <div className="sd-container">
            <div className="sd-cta tp_fade_anim">
                <span className="sd-pill">{page.name}</span>
                <h2 className="sd-h2" style={{ marginTop: 24 }}>Let&apos;s build something people remember.</h2>
                <p className="sd-lead">{page.tagline}</p>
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
);
