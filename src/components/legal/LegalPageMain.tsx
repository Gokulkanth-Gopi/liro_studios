"use client";
/**
 * Shared shell for the Privacy Policy and Terms & Conditions pages:
 * same header, footer and smooth scrolling as the rest of the site, with a
 * readable single column and a sticky contents list on wide screens.
 */
import Link from 'next/link';
import { useGSAP } from '@gsap/react';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import BackToTop from '@/components/shared/BackToTop/BackToTop';
import HomeMainHeader from '@/layouts/headers/HomeMainHeader';
import MainFooter from '@/layouts/footers/MainFooter';
import { fadeAnimation } from '@/hooks/useGsapAnimation';
import useScrollSmooth from '@/hooks/useScrollSmooth';
import { useCursorAndBackground } from '@/hooks/useCursorAndBackground';
import type { LegalPageData } from '@/data/legalPages';
import './legal.scss';

const LegalPageMain = ({ page }: { page: LegalPageData }) => {
    useCursorAndBackground();
    useScrollSmooth();

    useGSAP(() => {
        const timer = setTimeout(() => fadeAnimation(), 100);
        return () => clearTimeout(timer);
    });

    // ScrollSmoother intercepts scrolling, so in-page anchors need its scrollTo
    const jump = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
        const smoother = ScrollSmoother.get();
        if (!smoother) return;
        e.preventDefault();
        smoother.scrollTo(`#${id}`, true, 'top 110px');
        history.replaceState(null, '', `#${id}`);
    };

    const other =
        page.slug === 'privacy-policy'
            ? { href: '/terms-and-conditions', label: 'Terms & Conditions' }
            : { href: '/privacy-policy', label: 'Privacy Policy' };

    return (
        <>
            <div id="magic-cursor" className="cursor-bg-red-2">
                <div id="ball"></div>
            </div>
            <BackToTop />
            <HomeMainHeader />

            <div id="smooth-wrapper">
                <div id="smooth-content">
                    <main id="main" className="liro-legal">
                        <header className="liro-legal-hero">
                            <div className="container container-1230">
                                <div>
                                    <span className="liro-legal-eyebrow">{page.eyebrow}</span>
                                    <h1 className="liro-legal-title">{page.title}</h1>
                                    <p className="liro-legal-updated">Last updated: {page.updated}</p>
                                </div>
                            </div>
                        </header>

                        <div className="container container-1230">
                            <div className="liro-legal-layout">
                                <nav className="liro-legal-toc" aria-label="On this page">
                                    <p className="liro-legal-toc-title">On this page</p>
                                    <ol>
                                        {page.sections.map((s) => (
                                            <li key={s.id}>
                                                <a href={`#${s.id}`} onClick={(e) => jump(e, s.id)}>{s.heading}</a>
                                            </li>
                                        ))}
                                    </ol>
                                </nav>

                                <article className="liro-legal-body">
                                    <p className="liro-legal-intro">{page.intro}</p>
                                    {page.sections.map((s, i) => (
                                        <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`}>
                                            <h2 id={`${s.id}-h`}>
                                                <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                                                {s.heading}
                                            </h2>
                                            {s.blocks.map((b, j) =>
                                                typeof b === 'string' ? (
                                                    // eslint-disable-next-line react/no-array-index-key
                                                    <p key={j}>{b}</p>
                                                ) : (
                                                    // eslint-disable-next-line react/no-array-index-key
                                                    <ul key={j}>
                                                        {b.list.map((item) => <li key={item}>{item}</li>)}
                                                    </ul>
                                                ),
                                            )}
                                        </section>
                                    ))}
                                    <p className="liro-legal-see-also">
                                        See also our <Link href={other.href}>{other.label}</Link>.
                                    </p>
                                </article>
                            </div>
                        </div>
                    </main>
                    <MainFooter />
                </div>
            </div>
        </>
    );
};

export default LegalPageMain;
