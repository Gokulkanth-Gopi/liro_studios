"use client";

import SceneCanvas from '@/components/shared/SceneCanvas/SceneCanvas';
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import gsap from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { HERO_READY } from "@/components/shared/Preloader/Preloader";
import type { HeroScene } from "./studio/heroScene";
import { STEPS } from "./studio/steps";
import "./home-hero.scss";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

/** Text for each step after the opening view, in the order of STEPS. */
const PANELS = [
    { title: "It starts on set", text: "Product shoots, brand films and reels, lit and directed by our own crew.", href: "/services/photography-videography", link: "Photography and video" },
    { title: "Every frame in focus", text: "The right lens, light and angle for what your brand has to say.", href: "/services/digital-marketing", link: "Digital marketing" },
    { title: "The shot, as it lands", text: "High-definition photo and video that tell your story clearly.", href: "/services/content-production", link: "Content production" },
    { title: "Refined at the desk", text: "Colour grading, motion graphics and sound design on every edit.", href: "/services/motion-graphics", link: "Motion graphics" },
    { title: "Your brand, ready to grow", text: "Branding, social media, ads and websites from the same team.", href: "/services/branding", link: "Branding" },
];

/** Extra scroll distance for the story, in screens. */
const JOURNEY_SCREENS = 7;

/**
 * Home hero: a live 3D story told by scrolling. It opens on the whole studio, circles the
 * camera and dives into its lens, comes out as the photo on the camera's screen, opens that
 * photo in the edit lab, and ends on the logo. Each step has its own text (see steps.ts).
 * The scene follows the site theme: daylight in light mode, lamps on in dark mode.
 *
 * The text never waits for the 3D; Three.js loads afterwards and the room furnishes
 * itself. Rendering stops while the hero is off screen or the tab is hidden.
 * With reduced motion the hero is a single still screen.
 */
const HomeMainHero = () => {
    const heroRef = useRef<HTMLElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const sceneRef = useRef<HeroScene | null>(null);
    const progressRef = useRef(0);
    const railRef = useRef<HTMLElement>(null);
    const triggerRef = useRef<ScrollTrigger | null>(null);
    const [ready, setReady] = useState(false);
    const [active, setActive] = useState(0);
    const { resolvedTheme } = useTheme();

    useEffect(() => {
        if (resolvedTheme) sceneRef.current?.setDark(resolvedTheme === "dark");
    }, [resolvedTheme, ready]);

    useEffect(() => {
        const hero = heroRef.current;
        const canvas = canvasRef.current;
        if (!hero || !canvas) return;

        let scene: HeroScene | null = null;
        let cancelled = false;
        let onScreen = true;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const sync = () => scene?.setVisible(onScreen && !document.hidden);
        const resizer = new ResizeObserver(() => scene?.resize());
        const watcher = new IntersectionObserver(([entry]) => {
            onScreen = entry?.isIntersecting ?? true;
            sync();
        });
        const onPointer = (e: PointerEvent) => {
            if (e.pointerType !== "mouse") return;
            scene?.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
        };

        // The 3D scene is heavy: let the text, styles and fonts finish first
        const load = () => import("./studio/heroScene")
            .then(async ({ createHeroScene }) => {
                if (cancelled) return;
                const dark = document.documentElement.classList.contains("liro-dark");
                const made = await createHeroScene(canvas, { reducedMotion: reduced, dark });
                if (cancelled) {
                    made.dispose();
                    return;
                }
                scene = made;
                scene.setProgress(progressRef.current);
                sceneRef.current = scene;
                sync();
                resizer.observe(canvas);
                watcher.observe(hero);
                setReady(true);
                window.dispatchEvent(new Event(HERO_READY));
            })
            .catch((err) => {
                // No WebGL: the hero still works as text on its backdrop
                console.warn("3D hero unavailable", err);
                window.dispatchEvent(new Event(HERO_READY));
            });
        let timer = 0;
        const soon = () => {
            timer = window.setTimeout(() => !cancelled && load(), 250);
        };
        if (document.readyState === "complete") soon();
        else window.addEventListener("load", soon, { once: true });
        window.addEventListener("pointermove", onPointer, { passive: true });
        document.addEventListener("visibilitychange", sync);

        return () => {
            cancelled = true;
            window.clearTimeout(timer);
            window.removeEventListener("load", soon);
            resizer.disconnect();
            watcher.disconnect();
            window.removeEventListener("pointermove", onPointer);
            document.removeEventListener("visibilitychange", sync);
            scene?.dispose();
            sceneRef.current = null;
        };
    }, []);

    // The section is taller than the screen and the stage slides down inside it, so it
    // appears pinned. (position: sticky does not work inside ScrollSmoother, and a GSAP
    // pin would move the canvas around in the DOM.)
    useGSAP(() => {
        const hero = heroRef.current;
        const stage = stageRef.current;
        if (!hero || !stage) return;
        const mm = gsap.matchMedia();
        mm.add("(prefers-reduced-motion: no-preference)", () => {
            const size = () => {
                hero.style.height = `${Math.round(stage.offsetHeight + window.innerHeight * JOURNEY_SCREENS)}px`;
            };
            size();
            ScrollTrigger.addEventListener("refreshInit", size);
            const follow = (self: ScrollTrigger) => {
                gsap.set(stage, { y: (self.end - self.start) * self.progress, force3D: true });
                progressRef.current = self.progress;
                sceneRef.current?.setProgress(self.progress);
                // no text while the camera travels between two steps
                setActive(STEPS.findIndex((s) => self.progress >= s.from && self.progress <= s.to));
                railRef.current?.querySelectorAll<HTMLElement>("[data-fill]").forEach((el, i) => {
                    const a = STEPS[i]?.rest ?? 0;
                    const b = STEPS[i + 1]?.rest ?? 1;
                    el.style.transform = `scaleX(${gsap.utils.clamp(0, 1, (self.progress - a) / (b - a || 1))})`;
                });
            };
            const trigger = ScrollTrigger.create({
                trigger: hero,
                start: "top top",
                end: () => `+=${hero.offsetHeight - stage.offsetHeight}`,
                invalidateOnRefresh: true,
                onUpdate: follow,
                onRefresh: follow,
            });
            triggerRef.current = trigger;
            ScrollTrigger.refresh();
            return () => {
                triggerRef.current = null;
                ScrollTrigger.removeEventListener("refreshInit", size);
                trigger.kill();
                hero.style.height = "";
                gsap.set(stage, { clearProps: "transform" });
            };
        });
    }, { scope: heroRef });

    const goTo = (rest: number) => {
        const t = triggerRef.current;
        if (!t) return;
        const y = t.start + (t.end - t.start) * rest;
        const smoother = ScrollSmoother.get();
        if (smoother) smoother.scrollTo(y, true);
        else window.scrollTo({ top: y, behavior: "smooth" });
    };

    const panelClass = (i: number) => `liro-hero-copy ${active === i ? "is-active" : ""}`;

    return (
        <section ref={heroRef} className="liro-hero">
            <div ref={stageRef} className="liro-hero-stage">
                <SceneCanvas ref={canvasRef} className={`liro-hero-canvas ${ready ? "is-ready" : ""}`} />
                <div className={`liro-hero-scrim ${active === 1 || active === 2 ? "is-active" : ""}`} aria-hidden="true" />
                <div className="container container-1250 liro-hero-inner">
                    <div className={panelClass(0)}>
                        <h1 className="liro-hero-title">We help brands grow digitally.</h1>
                        <p className="liro-hero-text">
                            Branding, social media, video and web design from one creative team in Salem, Tamil Nadu.
                        </p>
                        <div className="liro-hero-actions">
                            <Link href="/contact" className="liro-hero-btn">Get a free consultation</Link>
                            <Link href="/services" className="liro-hero-link">See our services</Link>
                        </div>
                    </div>
                    {PANELS.map((p, i) => (
                        <div key={p.href} className={`${panelClass(i + 1)} liro-hero-stop`}>
                            <h2 className="liro-hero-title">{p.title}</h2>
                            <p className="liro-hero-text">{p.text}</p>
                            <div className="liro-hero-actions">
                                {i === PANELS.length - 1 && <Link href="/contact" className="liro-hero-btn">Get a free consultation</Link>}
                                <Link href={p.href} className="liro-hero-link">{p.link}</Link>
                            </div>
                        </div>
                    ))}
                    <nav ref={railRef} className="liro-hero-rail" aria-label="Story steps">
                        {STEPS.map((s, i) => (
                            <button key={s.name} type="button" onClick={() => goTo(s.rest)} aria-current={active === i ? "step" : undefined}>
                                {i < STEPS.length - 1 && <span className="liro-hero-track"><span data-fill /></span>}
                                {s.name}
                            </button>
                        ))}
                    </nav>
                </div>
            </div>
        </section>
    );
};

export default HomeMainHero;
