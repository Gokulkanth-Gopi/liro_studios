"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const HOLD = 1000;
const TOUCHED = ["wheel", "touchstart", "pointerdown", "keydown"];

/**
 * Opens every page at its top. Next.js scrolls up as well, but the page that is being left
 * runs its own smooth scrolling and can put the old position back while it closes.
 * The browser's Back and Forward keep their place, and links to a part of a page still work.
 */
const ScrollTop = () => {
    const pathname = usePathname();
    const shown = useRef(pathname);
    const byHistory = useRef(false);

    useEffect(() => {
        const onPop = () => {
            byHistory.current = true;
        };
        window.addEventListener("popstate", onPop);
        return () => window.removeEventListener("popstate", onPop);
    }, []);

    useEffect(() => {
        const back = byHistory.current;
        byHistory.current = false;
        if (shown.current === pathname) return;
        shown.current = pathname;
        if (back || window.location.hash) return;
        const toTop = () => {
            if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: "instant" });
        };
        ScrollTrigger.clearScrollMemory();
        toTop();
        // a late refresh can still bring the old position back: undo it, until the visitor takes over
        const release = () => {
            window.clearTimeout(timer);
            ScrollTrigger.removeEventListener("refresh", toTop);
            TOUCHED.forEach((name) => window.removeEventListener(name, release));
        };
        const timer = window.setTimeout(release, HOLD);
        ScrollTrigger.addEventListener("refresh", toTop);
        TOUCHED.forEach((name) => window.addEventListener(name, release, { passive: true }));
        return release;
    }, [pathname]);

    return null;
};

export default ScrollTop;
