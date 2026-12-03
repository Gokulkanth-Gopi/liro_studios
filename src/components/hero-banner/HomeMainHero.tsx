"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { useGSAP } from "@gsap/react";
import logo from "../../../public/assets/img/logo/logo.png";
import "./hero-loader.scss";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

/** Scroll length of the 3D story (the hero stays on screen for this long), in viewport heights. */
const HERO_SCROLL_VH = 5.5;
const HERO_SRC = "/hero-3d/index.html";
/** Give up waiting for the scene and reveal the page anyway after this long. */
const LOADER_TIMEOUT_MS = 15000;

export type HeroSceneState = {
    /** Damped story progress reported by the 3D scene (0 → 1). */
    progress: number;
    /** Where the particle logo sits on screen (viewport px), once formed. */
    rect: { left: number; top: number; width: number; height: number } | null;
};

/**
 * Pinned, scroll-driven 3D hero (built from /dist → /public/hero-3d), with an
 * ink-fill logo loading screen in front of it until the scene is ready.
 *
 * Smoothness: the iframe never receives pointer/wheel events
 * (pointer-events: none), so the page scrolls natively through ScrollSmoother.
 * The scene damps progress once more and reports the damped value back, so the
 * header's logo hand-off stays frame-locked to the 3D logo. The scene stops
 * rendering while the hero is off screen, so the rest of the page scrolls freely.
 */
const HomeMainHero = () => {
    const heroRef = useRef<HTMLElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);
    const iframeRef = useRef<HTMLIFrameElement>(null);
    const loaderRef = useRef<HTMLDivElement>(null);
    const pctRef = useRef<HTMLSpanElement>(null);

    // ---------- Loading screen: the logo fills with ink as the scene loads ----------
    useEffect(() => {
        const loader = loaderRef.current;
        const iframe = iframeRef.current;
        if (!loader || !iframe) return;

        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const t0 = performance.now();
        let reported = 0; // real milestones from the scene (0 → 1)
        let shown = 0; // what the ink shows, eased toward the target
        let ready = false;
        let finished = false;
        let raf = 0;
        let last = t0;

        const html = document.documentElement;
        html.classList.add("liro-hero-loading");

        const finish = () => {
            if (finished) return;
            finished = true;
            cancelAnimationFrame(raf);
            loader.style.setProperty("--fill", "100%");
            if (pctRef.current) pctRef.current.textContent = "100";
            gsap.timeline({
                delay: reduced ? 0 : 0.35,
                onComplete: () => {
                    loader.style.display = "none";
                },
            })
                .to(loader.querySelector(".liro-loader-mark"), { scale: 1.04, duration: 0.35, ease: "power2.out" })
                .to(loader, { autoAlpha: 0, duration: reduced ? 0.2 : 0.7, ease: "power2.inOut" }, reduced ? 0 : 0.15)
                .add(() => {
                    html.classList.remove("liro-hero-loading");
                    ScrollSmoother.get()?.paused(false);
                    iframe.contentWindow?.postMessage({ type: "START_INTRO" }, window.location.origin);
                }, reduced ? 0 : 0.35);
        };

        const tick = (now: number) => {
            const dt = Math.min(0.1, (now - last) / 1000);
            last = now;
            // Hold scrolling still while the loader is up (the smoother may appear later)
            ScrollSmoother.get()?.paused(true);
            // Gentle creep so the ink never stalls, capped below the real milestones
            const creep = 0.88 * (1 - Math.exp(-(now - t0) / 2600));
            const target = ready ? 1 : Math.max(reported, Math.min(creep, Math.max(reported, 0.25) + 0.3));
            shown += (target - shown) * Math.min(1, dt * (ready ? 6 : 2.5));
            loader.style.setProperty("--fill", `${(shown * 100).toFixed(2)}%`);
            if (pctRef.current) pctRef.current.textContent = String(Math.round(shown * 100));
            if (ready && shown > 0.995) {
                finish();
                return;
            }
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);

        const onMessage = (e: MessageEvent) => {
            if (e.origin !== window.location.origin || e.source !== iframe.contentWindow) return;
            const d = e.data;
            if (d?.type === "LOAD_PROGRESS" && typeof d.progress === "number") reported = Math.max(reported, d.progress);
            else if (d?.type === "SCENE_READY") {
                ready = true;
                // a scene that (re)loads after the loader has gone can start straight away
                if (finished) iframe.contentWindow?.postMessage({ type: "START_INTRO" }, window.location.origin);
            }
        };
        const onFrameLoad = () => { reported = Math.max(reported, 0.45); };
        window.addEventListener("message", onMessage);
        iframe.addEventListener("load", onFrameLoad);
        const timeout = window.setTimeout(() => { ready = true; }, LOADER_TIMEOUT_MS);

        return () => {
            cancelAnimationFrame(raf);
            clearTimeout(timeout);
            window.removeEventListener("message", onMessage);
            iframe.removeEventListener("load", onFrameLoad);
            html.classList.remove("liro-hero-loading");
            ScrollSmoother.get()?.paused(false);
        };
    }, []);

    // ---------- Scroll story ----------
    useGSAP(() => {
        const hero = heroRef.current;
        const iframe = iframeRef.current;
        if (!hero || !iframe) return;

        const post = (msg: Record<string, unknown>) =>
            iframe.contentWindow?.postMessage(msg, window.location.origin);

        const stage = stageRef.current;
        if (!stage) return;

        // "Pin" without moving anything in the DOM: the section is as tall as the
        // story, and the screen-sized stage inside it is shifted down by exactly the
        // distance scrolled, so it stays in view. (A GSAP pin re-parents the element on
        // every refresh, and re-parenting an iframe makes the browser reload it.)
        const size = () => {
            hero.style.height = `${Math.round(window.innerHeight * (1 + HERO_SCROLL_VH))}px`;
        };
        size();
        ScrollTrigger.addEventListener("refreshInit", size);

        const trigger = ScrollTrigger.create({
            trigger: hero,
            start: "top top",
            end: "bottom bottom",
            invalidateOnRefresh: true,
            onUpdate: (self) => {
                gsap.set(stage, { y: (self.end - self.start) * self.progress, force3D: true });
                post({ type: "SCROLL_PROGRESS", progress: self.progress });
            },
            onRefresh: (self) => {
                gsap.set(stage, { y: (self.end - self.start) * self.progress, force3D: true });
                post({ type: "SCROLL_PROGRESS", progress: self.progress });
            },
        });

        if (!iframe.getAttribute("src")) iframe.setAttribute("src", HERO_SRC);

        // Only render the 3D scene while any part of the hero is on screen
        const visibility = ScrollTrigger.create({
            trigger: hero,
            start: "top bottom",
            end: "bottom top",
            onToggle: (self) => post({ type: "HERO_VISIBLE", visible: self.isActive }),
        });

        const onMessage = (e: MessageEvent) => {
            if (e.origin !== window.location.origin || e.source !== iframe.contentWindow) return;
            const d = e.data;
            if (d?.type === "SCENE_STATE" && typeof d.progress === "number") {
                // Convert the rect from iframe space to viewport space.
                const box = iframe.getBoundingClientRect();
                const rect = d.rect
                    ? { left: box.left + d.rect.left, top: box.top + d.rect.top, width: d.rect.width, height: d.rect.height }
                    : null;
                window.dispatchEvent(
                    new CustomEvent<HeroSceneState>("hero-scene-state", { detail: { progress: d.progress, rect } })
                );
            } else if (d?.type === "HERO_READY" || d?.type === "SCENE_READY") {
                post({ type: "SCROLL_PROGRESS", progress: trigger.progress });
                post({ type: "HERO_VISIBLE", visible: visibility.isActive || trigger.progress < 1 });
            }
        };

        // Mouse parallax for the scene (the iframe itself ignores the pointer).
        let raf = 0;
        let px = 0;
        let py = 0;
        const onPointer = (e: PointerEvent) => {
            px = (e.clientX / window.innerWidth) * 2 - 1;
            py = -((e.clientY / window.innerHeight) * 2 - 1);
            if (!raf) {
                raf = requestAnimationFrame(() => {
                    raf = 0;
                    post({ type: "POINTER", x: px, y: py });
                });
            }
        };

        // The header asks the scene to fade its particle logo while docking.
        const onDock = (e: Event) => {
            post({ type: "LOGO_DOCK", docked: (e as CustomEvent<{ docked: boolean }>).detail.docked });
        };

        window.addEventListener("message", onMessage);
        window.addEventListener("pointermove", onPointer, { passive: true });
        window.addEventListener("hero-logo-dock", onDock);
        ScrollTrigger.refresh();

        return () => {
            ScrollTrigger.removeEventListener("refreshInit", size);
            trigger.kill();
            visibility.kill();
            cancelAnimationFrame(raf);
            window.removeEventListener("message", onMessage);
            window.removeEventListener("pointermove", onPointer);
            window.removeEventListener("hero-logo-dock", onDock);
        };
    }, { scope: heroRef });

    return (
        <section
            ref={heroRef}
            className="tp-hero-3d-wrap"
            aria-label="Liro Studios — from the shoot set to your brand"
            style={{
                position: "relative",
                width: "100%",
                height: `${(1 + HERO_SCROLL_VH) * 100}vh`,
                overflow: "hidden",
                zIndex: 5,
            }}
        >
            {/* The visible headline lives inside the 3D scene (an iframe), so the page's
                own h1 is here for search engines and screen readers. */}
            <h1 className="visually-hidden">Liro Studios: 360° digital marketing and creative agency in Salem, Tamil Nadu</h1>
            <div
                ref={stageRef}
                className="tp-hero-3d-stage"
                style={{ position: "relative", width: "100%", willChange: "transform" }}
            >
                {/* Loading screen: the Liro Studios logo fills with ink */}
                <div className="liro-loader" ref={loaderRef}>
                    <output className="visually-hidden">Loading Liro Studios</output>
                    <div className="liro-loader-mark">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img className="liro-loader-base" src={logo.src} alt="" width={logo.width} height={logo.height} />
                        <div className="liro-loader-ink" aria-hidden="true">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={logo.src} alt="" width={logo.width} height={logo.height} />
                        </div>
                    </div>
                    <p className="liro-loader-pct" aria-hidden="true">
                        <span ref={pctRef}>0</span>%
                    </p>
                </div>
                <iframe
                    ref={iframeRef}
                    title="Liro Studios 3D Hero Experience"
                    tabIndex={-1}
                    style={{
                        width: "100%",
                        height: "100%",
                        border: "none",
                        display: "block",
                        pointerEvents: "none",
                    }}
                    allow="accelerometer; autoplay; gyroscope"
                />
            </div>
        </section>
    );
};

export default HomeMainHero;
