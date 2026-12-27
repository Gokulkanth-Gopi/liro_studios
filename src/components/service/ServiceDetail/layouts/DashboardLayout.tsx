"use client";
import { ServicePageData } from '@/data/servicePagesData';
import AnalyticsProcess from '@/components/service/BusinessAnalytics/AnalyticsProcess';
import MeasureCards from '@/components/service/BusinessAnalytics/MeasureCards';
import { Crumb, HeroActions, SectionHead, RelatedServices, CtaBand } from '../ServiceSections';

const bars = [38, 62, 45, 80, 58, 92, 70];

/** Business Analytics — illustrative live dashboard, example report screens, data that moves through the process. */
const DashboardLayout = ({ page }: { page: ServicePageData }) => (
    <>
        <section className="sd-dash-hero">
            <div className="sd-container">
                <div className="sd-dash-grid">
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

                    {/* Decorative dashboard — illustrates the kind of view we build */}
                    <div className="sd-dash tp_fade_anim" data-delay=".3" aria-hidden="true">
                        <div className="sd-dash-top">
                            <b>Growth overview</b>
                            <span className="sd-live">Live</span>
                        </div>
                        <div className="sd-kpis">
                            {page.overview.highlights.map((h) => (
                                <div key={h.label}>
                                    <small>{h.label}</small>
                                    <strong>{h.value}</strong>
                                </div>
                            ))}
                        </div>
                        <div className="sd-charts">
                            <div>
                                <svg className="sd-line-chart" viewBox="0 0 300 140" preserveAspectRatio="none">
                                    <defs>
                                        <linearGradient id="sdAreaGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0" stopColor="#70c6e1" stopOpacity="0.45" />
                                            <stop offset="1" stopColor="#70c6e1" stopOpacity="0" />
                                        </linearGradient>
                                    </defs>
                                    {[35, 70, 105].map((y) => <line key={y} className="sd-grid-line" x1="0" x2="300" y1={y} y2={y} />)}
                                    <path className="sd-area" d="M0 120 L40 104 L80 110 L120 80 L160 86 L200 52 L240 60 L300 22 L300 140 L0 140 Z" />
                                    <path className="sd-stroke" d="M0 120 L40 104 L80 110 L120 80 L160 86 L200 52 L240 60 L300 22" />
                                </svg>
                            </div>
                            <div>
                                <div className="sd-bars">
                                    {bars.map((h, i) => (
                                        // eslint-disable-next-line react/no-array-index-key
                                        <i key={i} style={{ height: `${h}%`, animationDelay: `${0.4 + i * 0.1}s` }} />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <section className="sd-section">
            <div className="sd-container">
                <SectionHead eyebrow="What we measure" title={<>From raw numbers to <span className="sd-gradient-text">clear actions</span></>} text={page.tagline} />
                <MeasureCards offerings={page.offerings} />
            </div>
        </section>

        <AnalyticsProcess page={page} />
        <CtaBand page={page} />
        <RelatedServices page={page} />
    </>
);

export default DashboardLayout;
