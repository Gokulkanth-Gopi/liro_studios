"use client";

import SceneCanvas from '@/components/shared/SceneCanvas/SceneCanvas';
import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import flow from "../../../public/assets/img/service-page/process.webp";
import flowDark from "../../../public/assets/img/service-page/process-dark.webp";
import ThemedImage from "../shared/ThemedImage/ThemedImage";
import type { ProcessScene } from "./processScene";

/**
 * The four steps as a looping 3D story (see processScene.ts). The still picture shows first,
 * and stays for visitors who prefer reduced motion or have no 3D graphics.
 */
const ProcessStage = ({ onStep }: { onStep: (reached: number) => void }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const sceneRef = useRef<ProcessScene | null>(null);
    const stepRef = useRef(onStep);
    const [live, setLive] = useState(false);
    const { resolvedTheme } = useTheme();

    useEffect(() => {
        stepRef.current = onStep;
    }, [onStep]);

    useEffect(() => {
        if (resolvedTheme) sceneRef.current?.setDark(resolvedTheme === "dark");
    }, [resolvedTheme]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        let cancelled = false;
        let seen = false;
        const sync = () => sceneRef.current?.setVisible(seen && !document.hidden);
        const watcher = new IntersectionObserver(([entry]) => {
            seen = !!entry?.isIntersecting;
            sync();
        }, { threshold: 0.15 });
        const near = new IntersectionObserver(([entry]) => {
            if (!entry?.isIntersecting) return;
            near.disconnect();
            import("./processScene")
                .then(({ createProcessScene }) =>
                    createProcessScene(canvas, {
                        dark: !document.documentElement.classList.contains("liro-theme-light"),
                        complete: seen,
                        onStep: (reached) => stepRef.current(reached),
                        onReady: () => setLive(true),
                    })
                )
                .then((made) => {
                    if (cancelled) return made.dispose();
                    sceneRef.current = made;
                    made.setDark(!document.documentElement.classList.contains("liro-theme-light"));
                    sync();
                })
                .catch((err) => console.warn("3D process unavailable, keeping the picture", err));
        }, { rootMargin: "900px 0px" });

        watcher.observe(canvas);
        near.observe(canvas);
        document.addEventListener("visibilitychange", sync);
        return () => {
            cancelled = true;
            near.disconnect();
            watcher.disconnect();
            document.removeEventListener("visibilitychange", sync);
            sceneRef.current?.dispose();
            sceneRef.current = null;
        };
    }, []);

    return (
        <div className={`liro-process-stage ${live ? "is-live" : ""}`}>
            <ThemedImage
                image={{ image: flow, dark: flowDark, alt: "Four rising steps: research charts under a magnifying glass, a roadmap with pins, a page design on a tablet, and a rocket launching from a laptop" }}
                sizes="(max-width: 991px) 100vw, 720px" />
            <SceneCanvas ref={canvasRef} />
        </div>
    );
};

export default ProcessStage;
