"use client";
/**
 * Every page opens at the top — on link clicks, browser Back/Forward and reloads.
 *
 * The browser's own scroll restoration is switched off because, with
 * ScrollSmoother and the scroll-triggered reveals, landing mid-page showed
 * half-revealed sections. Links to an in-page anchor (#section) are left alone.
 */
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ScrollSmoother } from "gsap/ScrollSmoother";

const toTop = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    ScrollSmoother.get()?.scrollTop(0);
};

const RouteScrollReset = () => {
    const pathname = usePathname();

    useEffect(() => {
        if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
    }, []);

    useEffect(() => {
        if (window.location.hash) return;
        toTop();
        // The new page creates its own ScrollSmoother a moment later: reset that one too.
        let raf2 = 0;
        const raf1 = requestAnimationFrame(() => {
            raf2 = requestAnimationFrame(toTop);
        });
        const late = window.setTimeout(toTop, 150);
        return () => {
            cancelAnimationFrame(raf1);
            cancelAnimationFrame(raf2);
            clearTimeout(late);
        };
    }, [pathname]);

    return null;
};

export default RouteScrollReset;
