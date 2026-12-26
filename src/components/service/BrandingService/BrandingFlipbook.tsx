"use client";
/**
 * Brand book viewer (last section of the Branding page).
 *
 * A real book in 3D (see bookScene.ts): it lies closed, opens when it scrolls into view, and
 * its pages bend as they turn. Drag a page, click a side, use the buttons or a chapter name.
 * Phones look at one page at a time; swipe to go on.
 * With reduced motion or without 3D graphics the flat pages below stay.
 * Keyboard: ← / → while the Previous or Next button has focus.
 */
import SceneCanvas from '@/components/shared/SceneCanvas/SceneCanvas';
import { useCallback, useEffect, useRef, useState } from "react";
import Image, { StaticImageData } from "next/image";
import { useTheme } from "next-themes";
import { ChevronLeft, ChevronRight } from "lucide-react";
import page1 from "../../../../public/assets/img/project-img/page01.webp";
import page2 from "../../../../public/assets/img/project-img/page02.webp";
import page3 from "../../../../public/assets/img/project-img/page03.webp";
import page4 from "../../../../public/assets/img/project-img/page04.webp";
import page5 from "../../../../public/assets/img/project-img/page05.webp";
import page6 from "../../../../public/assets/img/project-img/page06.webp";
import type { BookScene } from "./bookScene";
import "./brand-book.scss";

const pages: { src: StaticImageData; alt: string }[] = [
  { src: page1, alt: "Youth Republic Party brand book — cover" },
  { src: page2, alt: "Logo variations: primary, secondary, emblem and word mark" },
  { src: page3, alt: "Logo inspiration: the wolf and the raised fist" },
  { src: page4, alt: "Mockups: staff kit, ID card and member card" },
  { src: page5, alt: "Colour palette" },
  { src: page6, alt: "Typography: Impact and Helvetica" },
];

const chapters = [
  { name: "Cover", page: 0 },
  { name: "Logo", page: 1 },
  { name: "Story", page: 2 },
  { name: "Mockups", page: 3 },
  { name: "Colour", page: 4 },
  { name: "Type", page: 5 },
];

/** First page of every place the reader can stop. */
const ONE_BY_ONE = [0, 1, 2, 3, 4, 5];
const BOOK_STOPS = [0, 1, 2, 4]; // closed, then two pages at a time
const FLAT_STOPS = [0, 2, 4];

const BrandingFlipbook = () => {
  const [at, setAt] = useState(0); // the page being read
  const [mobile, setMobile] = useState(false);
  const [live, setLive] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<BookScene | null>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const stops = mobile ? ONE_BY_ONE : live ? BOOK_STOPS : FLAT_STOPS;
  const stop = stops.reduce((best, page, i) => (page <= at ? i : best), 0);
  const go = useCallback((dir: 1 | -1) => setAt((now) => {
    const here = stops.reduce((best, page, i) => (page <= now ? i : best), 0);
    return stops[Math.max(0, Math.min(stops.length - 1, here + dir))]!;
  }), [stops]);

  const goRef = useRef(go);
  useEffect(() => {
    goRef.current = go;
  }, [go]);
  useEffect(() => {
    sceneRef.current?.show(at, mobile);
  }, [at, mobile, live]);
  useEffect(() => {
    if (resolvedTheme) sceneRef.current?.setDark(resolvedTheme === "dark");
  }, [resolvedTheme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    let seen = false;
    let opened = false;
    let opening = 0;
    const sync = () => {
      const scene = sceneRef.current;
      scene?.setVisible(seen && !document.hidden);
      if (!scene || !seen || opened) return;
      // let the reader see the cover, then open the book for them
      opened = true;
      opening = window.setTimeout(() => setAt((now) => (now === 0 ? 1 : now)), 1100);
    };
    const watcher = new IntersectionObserver(([entry]) => {
      seen = !!entry?.isIntersecting;
      sync();
    }, { threshold: 0.45 });
    const near = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      near.disconnect();
      import("./bookScene")
        .then(({ createBookScene }) => createBookScene(canvas, {
          pages: pages.map((p) => p.src.src),
          dark: !document.documentElement.classList.contains("liro-theme-light"),
          onTurn: (dir) => goRef.current(dir),
        }))
        .then((made) => {
          if (cancelled) return made.dispose();
          sceneRef.current = made;
          made.setDark(!document.documentElement.classList.contains("liro-theme-light"));
          setLive(true);
          sync();
        })
        .catch((err) => console.warn("3D brand book unavailable, keeping the flat pages", err));
    }, { rootMargin: "900px 0px" });
    watcher.observe(canvas);
    near.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelled = true;
      clearTimeout(opening);
      near.disconnect();
      watcher.disconnect();
      document.removeEventListener("visibilitychange", sync);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
  };

  const first = stops[stop]!;
  const last = (stops[stop + 1] ?? pages.length) - 1;
  const atStart = stop === 0;
  const atEnd = stop === stops.length - 1;
  const page = (i: number) => <Image src={pages[i]!.src} alt={pages[i]!.alt} sizes="(max-width: 767px) 90vw, 480px" className="bb-img" />;

  return (
    <section className="bb-area" aria-labelledby="bb-title">
      <div className="container container-1230">
        <div className="bb-head">
          <div>
            <span className="bb-eyebrow">Brand book</span>
            <h2 className="bb-title" id="bb-title">Youth Republic Party</h2>
          </div>
          <p className="bb-lead">
            A complete identity system, from logo variations and inspiration to mockups, colour and type, delivered as a
            brand book the client&apos;s team can use every day.
          </p>
        </div>

        <div className={`bb-stage ${live ? "is-live" : ""}`}>
          {/* Flat pages, also what screen readers get */}
          <figure className={`bb-flat ${mobile ? "is-single" : ""}`}>
            <figcaption className="visually-hidden">
              Brand book, {first === last ? `page ${first + 1}` : `pages ${first + 1} to ${last + 1}`} of {pages.length}
            </figcaption>
            {page(first)}
            {last > first && page(last)}
          </figure>
          <SceneCanvas ref={canvasRef} className={`bb-canvas ${atStart ? "" : "has-prev"}`} />
        </div>

        <div className="bb-chapters" role="group" aria-label="Chapters">
          {chapters.map(({ name, page: p }) => (
            <button key={name} type="button" aria-pressed={p >= first && p <= last} onClick={() => setAt(stops.reduce((best, s) => (s <= p ? s : best), 0))}>
              {name}
            </button>
          ))}
        </div>

        {/* Arrow keys turn pages while either button has focus */}
        <div className="bb-controls">
          <button type="button" className="bb-btn" onClick={() => go(-1)} onKeyDown={onKey} aria-disabled={atStart} aria-label="Previous page">
            <ChevronLeft />
          </button>
          <p className="bb-count" aria-live="polite">
            {live && first === 0 ? "Cover" : (
              <>{first === last ? `Page ${first + 1}` : `Pages ${first + 1}–${last + 1}`} <span>of {pages.length}</span></>
            )}
          </p>
          <button type="button" className="bb-btn" onClick={() => go(1)} onKeyDown={onKey} aria-disabled={atEnd} aria-label="Next page">
            <ChevronRight />
          </button>
        </div>
      </div>
    </section>
  );
};

export default BrandingFlipbook;
