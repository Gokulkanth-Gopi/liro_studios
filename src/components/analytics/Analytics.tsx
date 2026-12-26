"use client";
/**
 * Visitor statistics. Does nothing, and shows nothing, until at least one ID is
 * set in the hosting environment (see .env.example). When one is set, visitors
 * are asked first and nothing loads unless they agree.
 *
 * Before switching this on, update the cookies section of src/data/legalPages.ts:
 * it currently says the site uses no analytics.
 */
import { useEffect, useState } from 'react';
import Link from 'next/link';
import './analytics.scss';

const GTM = process.env.NEXT_PUBLIC_GTM_ID;
const GA4 = process.env.NEXT_PUBLIC_GA4_ID;
const CLARITY = process.env.NEXT_PUBLIC_CLARITY_ID;
const ENABLED = Boolean(GTM || GA4 || CLARITY);
const KEY = 'liro-analytics-consent';

type Win = typeof globalThis & {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
};

const addScript = (src: string) => {
    const s = document.createElement('script');
    s.async = true;
    s.src = src;
    document.head.append(s);
};

const start = () => {
    const w = globalThis as Win;
    w.dataLayer = w.dataLayer ?? [];
    if (GTM) {
        w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
        addScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM)}`);
    }
    if (GA4) {
        // gtag needs the real `arguments` object, not an array
        w.gtag = function gtag() {
            // eslint-disable-next-line prefer-rest-params
            w.dataLayer!.push(arguments);
        };
        w.gtag('js', new Date());
        w.gtag('config', GA4);
        addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4)}`);
    }
    if (CLARITY) {
        const clarity: Win['clarity'] = (...args) => {
            (clarity!.q = clarity!.q ?? []).push(args);
        };
        w.clarity = clarity;
        addScript(`https://www.clarity.ms/tag/${encodeURIComponent(CLARITY)}`);
    }
};

/** Never include what a visitor typed: only the kind of action and the page. */
const track = (event: string, detail: Record<string, string> = {}) => {
    const w = globalThis as Win;
    const data = { ...detail, page_path: location.pathname };
    if (w.gtag) w.gtag('event', event, data);
    else w.dataLayer?.push({ event, ...data });
    w.clarity?.('event', event);
};

const onClick = (e: MouseEvent) => {
    const link = (e.target as Element | null)?.closest?.('a');
    const href = link?.getAttribute('href');
    if (!href) return;
    if (href.startsWith('tel:')) track('click_to_call');
    else if (href.startsWith('mailto:')) track('click_email');
    else if (href.includes('wa.me/')) track('click_whatsapp');
    else if (href === '/contact') track('cta_click', { link_text: (link!.textContent ?? '').trim().slice(0, 60) });
};
const onLead = () => track('generate_lead', { method: 'contact_form' });

const Analytics = () => {
    const [choice, setChoice] = useState<string | null>('unknown');

    useEffect(() => {
        if (ENABLED) setChoice(localStorage.getItem(KEY));
    }, []);

    useEffect(() => {
        if (!ENABLED || choice !== 'yes') return;
        if (!(globalThis as Win).dataLayer) start();
        document.addEventListener('click', onClick, true);
        globalThis.addEventListener('liro:lead', onLead);
        return () => {
            document.removeEventListener('click', onClick, true);
            globalThis.removeEventListener('liro:lead', onLead);
        };
    }, [choice]);

    if (!ENABLED || choice) return null;

    const choose = (value: 'yes' | 'no') => {
        localStorage.setItem(KEY, value);
        setChoice(value);
    };

    return (
        <section className="liro-consent" aria-label="Analytics choice">
            <p>
                May we count visits and clicks to improve this site? <Link href="/privacy-policy">Privacy policy</Link>
            </p>
            <div>
                <button type="button" onClick={() => choose('no')}>No thanks</button>
                <button type="button" onClick={() => choose('yes')}>Allow</button>
            </div>
        </section>
    );
};

export default Analytics;
