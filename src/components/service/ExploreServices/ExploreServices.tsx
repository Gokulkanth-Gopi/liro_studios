"use client";
/**
 * "Explore more services" — shown at the bottom of every service page.
 * Lists every other service (same list as the header dropdown).
 * Laptop: card grid. Phone: compact list rows.
 */
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import serviceNav from '@/data/header-menu/serviceNav';
import './explore-services.scss';

const ExploreServices = ({ currentPath }: { currentPath: string }) => {
    const others = serviceNav.filter((s) => s.link !== '/services' && s.link !== currentPath);

    return (
        <section className="liro-explore" aria-labelledby="liro-explore-title">
            <div className="liro-explore-inner">
                <div className="liro-explore-head">
                    <div>
                        <span className="liro-explore-eyebrow">Explore more services</span>
                        <h2 className="liro-explore-title" id="liro-explore-title">
                            Everything your brand needs, <span>under one roof</span>
                        </h2>
                    </div>
                    <Link className="liro-explore-all" href="/services">
                        View all services <ArrowUpRight aria-hidden="true" />
                    </Link>
                </div>

                <ul className="liro-explore-grid">
                    {others.map((s) => (
                        <li key={s.link}>
                            <Link className="liro-explore-card" href={s.link}>
                                <span className="liro-explore-name">{s.title}</span>
                                {s.blurb && <span className="liro-explore-blurb">{s.blurb}</span>}
                                <span className="liro-explore-arrow" aria-hidden="true">
                                    <ArrowUpRight />
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
};

export default ExploreServices;
