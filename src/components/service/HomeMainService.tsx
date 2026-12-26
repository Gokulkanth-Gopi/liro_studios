"use client";

import SceneCanvas from '@/components/shared/SceneCanvas/SceneCanvas';
import { useEffect, useRef, useState } from "react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import megaphone from "../../../public/assets/img/services-3d/megaphone.webp";
import brandkit from "../../../public/assets/img/services-3d/brandkit.webp";
import phone from "../../../public/assets/img/services-3d/phone.webp";
import camera from "../../../public/assets/img/services-3d/camera.webp";
import browser from "../../../public/assets/img/services-3d/browser.webp";
import type { TileScene } from "./tileScene";
import type { TileName } from "./tiles";
import "./home-services.scss";

const SERVICES: { title: string; text: string; href: string; image: StaticImageData; tone: string; tile: TileName }[] = [
    { title: "Digital marketing", text: "SEO, paid ads and campaigns planned around revenue.", href: "/services/digital-marketing", image: megaphone, tone: "sky", tile: "marketing" },
    { title: "Branding", text: "Logos, colours and guidelines people remember you by.", href: "/services/branding", image: brandkit, tone: "leaf", tile: "branding" },
    { title: "Social media", text: "Strategy, posts and community on every platform.", href: "/services/social-media-marketing", image: phone, tone: "indigo", tile: "social" },
    { title: "Content production", text: "Video, photos and copy, all made in-house.", href: "/services/content-production", image: camera, tone: "blue", tile: "content" },
    { title: "Web design", text: "Fast websites built to turn visitors into customers.", href: "/services/web-design", image: browser, tone: "mint", tile: "web" },
];

/**
 * Services: each tile holds a small 3D story that loops (see tiles.ts). The still picture
 * shows first and stays for visitors who prefer reduced motion or have no 3D graphics.
 */
const HomeMainService = () => {
    const gridRef = useRef<HTMLUListElement>(null);
    const [live, setLive] = useState<boolean[]>([]);

    useEffect(() => {
        const grid = gridRef.current;
        if (!grid || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const canvases = [...grid.querySelectorAll("canvas")];
        let scene: TileScene | null = null;
        let cancelled = false;
        const seen = canvases.map(() => false);

        const watcher = new IntersectionObserver((entries) => {
            entries.forEach((e) => {
                const i = canvases.indexOf(e.target as HTMLCanvasElement);
                seen[i] = e.isIntersecting;
                scene?.setVisible(i, e.isIntersecting);
            });
        });
        const onHide = () => scene?.setAwake(!document.hidden);

        const near = new IntersectionObserver(([entry]) => {
            if (!entry?.isIntersecting) return;
            near.disconnect();
            import("./tileScene")
                .then(({ createTileScene }) =>
                    createTileScene(
                        SERVICES.map((s, i) => ({ name: s.tile, canvas: canvases[i]! })),
                        (i) => setLive((was) => SERVICES.map((_, k) => k === i || !!was[k]))
                    )
                )
                .then((made) => {
                    if (cancelled) return made.dispose();
                    scene = made;
                    seen.forEach((v, i) => made.setVisible(i, v));
                    onHide();
                })
                .catch((err) => console.warn("Animated service tiles unavailable, keeping the pictures", err));
        }, { rootMargin: "900px 0px" });

        canvases.forEach((c) => watcher.observe(c));
        near.observe(grid);
        document.addEventListener("visibilitychange", onHide);
        return () => {
            cancelled = true;
            near.disconnect();
            watcher.disconnect();
            document.removeEventListener("visibilitychange", onHide);
            scene?.dispose();
        };
    }, []);

    return (
        <section id="down" className="liro-services">
            <div className="container container-1250">
                <div className="liro-services-head">
                    <h2>Everything your brand needs, made under one roof</h2>
                    <Link href="/services">View all services</Link>
                </div>
                <ul ref={gridRef} className="liro-services-grid">
                    {SERVICES.map((s, i) => (
                        <li key={s.href} className={`liro-service-card is-${s.tone} ${live[i] ? "is-live" : ""}`}>
                            <div className="liro-service-copy">
                                <h3><Link href={s.href}>{s.title}</Link></h3>
                                <p>{s.text}</p>
                            </div>
                            <Image src={s.image} alt="" sizes="(max-width: 767px) 90vw, (max-width: 1199px) 50vw, 600px" />
                            <SceneCanvas />
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
};

export default HomeMainService;
