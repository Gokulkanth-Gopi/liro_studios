'use client';
import whiteLogo from "../../../public/assets/img/logo/logo.png";
import darkLogo from "../../../public/assets/img/logo/logo-dark.png";
import OffCanvasPanel from "@/components/offcanvas/OffCanvasPanel";
import useStickyHeader from "../../hooks/useStickyHeader";
import { ArrowSvg, ButtonBlurFilter } from "@/svg";
import NavMenus from "../subComponents/NavMenus";
import { useState, useRef, useEffect } from "react";
import gsap from "gsap";
import type { HeroSceneState } from "@/components/hero-banner/HomeMainHero";
import Image from 'next/image';
import Link from 'next/link';

const HomeMainHeader = ({ containerCls = "container-1250" }: { containerCls?: string }) => {
    const [openOffCanvas, setOpenOffCanvas] = useState(false);
    const isSticky = useStickyHeader(20);
    const menuColor = 'white';

    const headerRef = useRef<HTMLDivElement>(null);
    const headerLogoRef = useRef<HTMLDivElement>(null);
    const dockingLogoRef = useRef<HTMLDivElement>(null);
    const dockingDarkRef = useRef<HTMLDivElement>(null);

    /**
     * Home page only: the navbar stays hidden through the 3D hero story. When the
     * scene has formed the particle logo, a crisp copy of the logo appears exactly
     * on top of it, then glides into the navbar slot while the navbar slides in.
     * Scrolling back up reverses it. Pages without the 3D hero skip all of this.
     */
    useEffect(() => {
        const header = headerRef.current;
        const staticLogo = headerLogoRef.current;
        const docking = dockingLogoRef.current;
        const dockingDark = dockingDarkRef.current;
        const hero = document.querySelector<HTMLElement>('.tp-hero-3d-wrap');
        if (!header || !staticLogo || !docking || !dockingDark) return;

        if (!hero) {
            gsap.set(header, { autoAlpha: 1, y: 0 });
            gsap.set(staticLogo, { opacity: 1 });
            gsap.set(docking, { autoAlpha: 0 });
            return;
        }

        const DOCK_AT = 0.965; // scene progress where the hand-off starts (logo fully formed by 0.95)
        const UNDOCK_BELOW = 0.945; // hysteresis so small scroll jitters don't flip it
        let docked = false;
        let tl: gsap.core.Timeline | null = null;
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const announce = (value: boolean) =>
            window.dispatchEvent(new CustomEvent('hero-logo-dock', { detail: { docked: value } }));

        const visibleLogoImg = () =>
            Array.from(staticLogo.querySelectorAll('img')).find((img) => getComputedStyle(img).display !== 'none') ??
            staticLogo;

        const heroPassed = () => hero.getBoundingClientRect().bottom <= 1;

        const showFinal = () => {
            tl?.kill();
            docked = true;
            announce(true);
            gsap.set(header, { autoAlpha: 1, y: 0 });
            gsap.set(staticLogo, { opacity: 1 });
            gsap.set(docking, { autoAlpha: 0 });
        };

        const hide = (instant = false) => {
            tl?.kill();
            docked = false;
            announce(false);
            gsap.to(header, { autoAlpha: 0, y: -100, duration: instant ? 0 : 0.45, ease: 'power2.in', overwrite: true });
            gsap.set(staticLogo, { opacity: 0 });
            gsap.to(docking, { autoAlpha: 0, duration: instant ? 0 : 0.3, overwrite: true });
        };

        const dockIn = (rect: HeroSceneState['rect']) => {
            if (reduceMotion || !rect || heroPassed()) {
                showFinal();
                return;
            }
            docked = true;
            tl?.kill();
            // final slot of the navbar logo (the header is still shifted up while hidden)
            const slot = visibleLogoImg().getBoundingClientRect();
            const shift = Number(gsap.getProperty(header, 'y')) || 0;
            const isLight = document.documentElement.classList.contains('liro-theme-light');

            gsap.set(staticLogo, { opacity: 0 });
            gsap.set(dockingDark, { opacity: 0 });
            const glow = 'drop-shadow(0 0 22px rgba(105, 196, 91, 0.55)) drop-shadow(0 0 8px rgba(112, 198, 225, 0.45))';
            const noGlow = 'drop-shadow(0 0 0px rgba(105, 196, 91, 0)) drop-shadow(0 0 0px rgba(112, 198, 225, 0))';
            gsap.set(docking, { x: rect.left, y: rect.top, width: rect.width, autoAlpha: 0, scale: 0.97, filter: noGlow, force3D: true });

            // 1) the crisp Liro Studios logo settles over the formed particle logo
            // 2) it holds, fully formed, for a beat
            // 3) then glides into the navbar while the navbar slides in
            const HOLD = 1.15;
            tl = gsap
                .timeline({
                    onComplete: () => {
                        gsap.set(staticLogo, { opacity: 1 });
                        gsap.set(docking, { autoAlpha: 0, clearProps: 'filter,scale' });
                    },
                })
                .to(docking, { autoAlpha: 1, scale: 1, filter: glow, duration: 0.6, ease: 'power2.out' }, 0)
                .call(() => { announce(true); }, undefined, 0.2) // particles fade out under the crisp logo
                .to(docking, { filter: noGlow, duration: 0.8, ease: 'power1.inOut' }, HOLD - 0.2)
                .to(docking, { x: slot.left, y: slot.top - shift, width: slot.width, duration: 1.1, ease: 'power3.inOut' }, HOLD)
                .to(header, { autoAlpha: 1, y: 0, duration: 0.75, ease: 'power3.out' }, HOLD + 0.45);
            if (isLight) tl.to(dockingDark, { opacity: 1, duration: 0.5, ease: 'none' }, HOLD + 0.6);
        };

        const onScene = (e: Event) => {
            const { progress, rect } = (e as CustomEvent<HeroSceneState>).detail;
            if (!docked && progress >= DOCK_AT) dockIn(rect);
            else if (docked && progress < UNDOCK_BELOW && !heroPassed()) hide();
        };

        // Fast scrolls or jumps past the hero: just show the finished navbar.
        const onScroll = () => {
            if (!docked && heroPassed()) showFinal();
        };

        if (heroPassed()) showFinal();
        else hide(true);

        window.addEventListener('hero-scene-state', onScene);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            tl?.kill();
            window.removeEventListener('hero-scene-state', onScene);
            window.removeEventListener('scroll', onScroll);
        };
    }, []);

    return (
        <>
            {/* Home only: the logo that docks from the 3D hero into the navbar */}
            <div
                ref={dockingLogoRef}
                aria-hidden="true"
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: 150,
                    pointerEvents: 'none',
                    zIndex: 1000,
                    opacity: 0,
                    visibility: 'hidden',
                    willChange: 'transform, width, opacity',
                }}
            >
                <Image src={whiteLogo} alt="" width={600} height={161} priority style={{ width: '100%', height: 'auto', display: 'block' }} />
                <div ref={dockingDarkRef} style={{ position: 'absolute', inset: 0, opacity: 0 }}>
                    <Image src={darkLogo} alt="" width={600} height={161} style={{ width: '100%', height: 'auto', display: 'block' }} />
                </div>
            </div>

            <div
                ref={headerRef}
                className={`tp-header-area tp-header-ptb tp-header-blur header-transparent border-style-line tp-header-border ${isSticky ? 'header-sticky' : ''}`}
                style={{
                    padding: '10px 0',
                    height: '90px',
                    display: 'flex',
                    alignItems: 'center',
                    willChange: 'opacity, transform',
                }}
            >
                <div className={`container ${containerCls}`} style={{ width: '100%' }}>
                    <div className="row align-items-center" style={{ height: '100%' }}>
                        <div className="col-xl-2 col-lg-6 col-6" style={{ display: 'flex', alignItems: 'center' }}>
                            <div
                                ref={headerLogoRef}
                                className="tp-header-logo"
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                }}
                            >
                                <Link href="/" aria-label="Liro Studios Home">
                                    <Image className="liro-logo-on-dark" width={150} height={40} src={whiteLogo} alt="Liro Studios - Creative Digital Agency Logo" style={{ height: 'auto' }} priority />
                                    <Image className="liro-logo-on-light" width={150} height={40} src={darkLogo} alt="Liro Studios - Creative Digital Agency Logo" style={{ height: 'auto' }} priority />
                                </Link>
                            </div>
                        </div>
                        <div className="col-xl-7 d-none d-xl-block" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div className="tp-header-box text-center" style={{ width: '100%' }}>
                                <div className={`tp-header-menu tp-header-dropdown dropdown-white-bg`}>
                                    <nav className="tp-mobile-menu-active">
                                        <NavMenus menuColor={menuColor} />
                                    </nav>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-3 col-lg-6 col-6" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                            <div className="tp-header-right d-flex align-items-center justify-content-end" style={{ height: '100%' }}>
                                <div className="tp-header-btn-box d-none d-md-flex">
                                    <Link href="/contact" className="tp-btn-black btn-red-bg" aria-label="Contact Us for a Free Consultation">
                                        <span className="tp-btn-black-filter-blur">
                                            <ButtonBlurFilter filterId="buttonFilter" />
                                        </span>
                                        <span className="tp-btn-black-filter d-inline-flex align-items-center" style={{ filter: "url(#buttonFilter)" }}>
                                            <span className="tp-btn-black-text">Get a Free Consultation</span>
                                            <span className="tp-btn-black-circle">
                                                <ArrowSvg />
                                            </span>
                                        </span>
                                    </Link>
                                </div>
                                <div className="tp-header-bar ml-20 d-xl-none">
                                    <button onClick={() => setOpenOffCanvas(true)} className="tp-offcanvas-open-btn" aria-label="Open Navigation Menu">
                                        <i></i>
                                        <i></i>
                                        <i></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* off canvas */}
            <OffCanvasPanel openOffcanvas={openOffCanvas} setOpenOffcanvas={setOpenOffCanvas} />
        </>
    );
};

export default HomeMainHeader;
