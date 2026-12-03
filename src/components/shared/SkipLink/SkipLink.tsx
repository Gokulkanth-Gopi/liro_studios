"use client";
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { ScrollSmoother } from 'gsap/ScrollSmoother';

/**
 * "Skip to content" link for keyboard and screen-reader users. Hidden until
 * focused with Tab; jumps past the header to the page's <main>.
 */
const SkipLink = () => {
    const pathname = usePathname();
    // Give each page's <main> the id this link points to (pages render their own <main>)
    useEffect(() => {
        const main = document.querySelector('main');
        if (main && !main.id) main.id = 'main';
        if (main && !main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
    }, [pathname]);

    return (
    <a
        href="#main"
        className="liro-skip-link"
        onClick={(e) => {
            const main = document.querySelector('main');
            if (!main) return;
            e.preventDefault();
            main.setAttribute('tabindex', '-1');
            main.focus({ preventScroll: true });
            const smoother = ScrollSmoother.get();
            if (smoother) smoother.scrollTo(main, false, 'top 90px');
            else main.scrollIntoView();
        }}
    >
        Skip to content
    </a>
    );
};

export default SkipLink;
