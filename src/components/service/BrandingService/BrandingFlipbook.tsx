"use client";
/**
 * Brand book: the YRP identity guidelines as a flippable book.
 * Desktop shows a two-page spread with a 3D page turn; phones show one page
 * at a time. Opens itself once when scrolled into view.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import page1 from "../../../../public/assets/img/project-img/page01.webp";
import page2 from "../../../../public/assets/img/project-img/page02.webp";
import page3 from "../../../../public/assets/img/project-img/page03.webp";
import page4 from "../../../../public/assets/img/project-img/page04.webp";
import page5 from "../../../../public/assets/img/project-img/page05.webp";
import page6 from "../../../../public/assets/img/project-img/page06.webp";

const pages = [
  { src: page1, label: "Brand overview" },
  { src: page2, label: "Logo variations" },
  { src: page3, label: "Logo concept" },
  { src: page4, label: "Mockups" },
  { src: page5, label: "Colour palette" },
  { src: page6, label: "Typography" },
];

// Each sheet carries two pages: front (right-hand) and back (left-hand once turned)
const sheets = [0, 2, 4].map((i) => ({ front: pages[i]!, back: pages[i + 1]! }));

const BrandingFlipbook = () => {
  const [turned, setTurned] = useState(0); // number of sheets turned (desktop)
  const [single, setSingle] = useState(0); // current page (phones)
  const [isMobile, setIsMobile] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const opened = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Open the cover once the book scrolls into view
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting && !opened.current) {
        opened.current = true;
        setTimeout(() => setTurned((t) => (t === 0 ? 1 : t)), 700);
      }
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const max = isMobile ? pages.length - 1 : sheets.length;
  const pos = isMobile ? single : turned;
  const next = useCallback(() => (isMobile ? setSingle((p) => Math.min(p + 1, pages.length - 1)) : setTurned((t) => Math.min(t + 1, sheets.length))), [isMobile]);
  const prev = useCallback(() => (isMobile ? setSingle((p) => Math.max(p - 1, 0)) : setTurned((t) => Math.max(t - 1, 0))), [isMobile]);

  // Pages visible right now, for the counter
  const status = isMobile
    ? `Page ${single + 1} of ${pages.length} · ${pages[single]!.label}`
    : turned === 0
      ? `Cover · Page 1 of ${pages.length}`
      : turned === sheets.length
        ? `Page ${pages.length} of ${pages.length} · Back cover`
        : `Pages ${turned * 2}–${turned * 2 + 1} of ${pages.length}`;

  return (
    <section ref={sectionRef} className="sd-page bf-section" aria-labelledby="bf-title">
      <div className="sd-container">
        <div className="bf-head">
          <span className="sd-eyebrow">Brand book</span>
          <h2 className="sd-h2" id="bf-title">Flip through a full identity system</h2>
          <p className="sd-lead">
            Youth Republic Party: logo, variations, mockups, colour palette and typography, all in one brand guideline.
          </p>
        </div>

        <div
          className={`bf-book ${isMobile ? "is-single" : ""}`}
          role="region"
          aria-roledescription="book"
          aria-label="YRP brand guidelines"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") { e.preventDefault(); next(); }
            if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
          }}
        >
          {isMobile ? (
            <div className="bf-single">
              {pages.map((p, i) => (
                <div key={p.label} className={`bf-single-page ${i === single ? "is-active" : ""}`} aria-hidden={i !== single}>
                  <Image src={p.src} alt={i === single ? `YRP brand book — ${p.label}` : ""} className="sd-img-cover" sizes="90vw" />
                </div>
              ))}
            </div>
          ) : (
            <div className="bf-spread">
              {/* Static covers under the pages */}
              <div className="bf-cover bf-cover-front" aria-hidden="true">
                <span>Brand Guidelines</span>
                <strong>Youth Republic Party</strong>
                <em>by Liro Studios</em>
              </div>
              <div className="bf-cover bf-cover-back" aria-hidden="true">
                <strong>Liro Studios</strong>
                <span>Grow Digitally</span>
              </div>

              {sheets.map((sheet, i) => {
                const isTurned = i < turned;
                return (
                  <button
                    key={sheet.front.label}
                    type="button"
                    className={`bf-sheet ${isTurned ? "is-turned" : ""}`}
                    style={{ zIndex: isTurned ? i + 1 : sheets.length - i + 10 }}
                    onClick={() => (isTurned ? prev() : next())}
                    aria-label={isTurned ? "Turn back a page" : "Turn the page"}
                  >
                    <span className="bf-face bf-front">
                      <Image src={sheet.front.src} alt={`YRP brand book — ${sheet.front.label}`} className="sd-img-cover" sizes="500px" />
                    </span>
                    <span className="bf-face bf-back">
                      <Image src={sheet.back.src} alt={`YRP brand book — ${sheet.back.label}`} className="sd-img-cover" sizes="500px" />
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="bf-controls">
          <button type="button" onClick={prev} disabled={pos === 0} aria-label="Previous page"><ChevronLeft /></button>
          <span aria-live="polite">{status}</span>
          <button type="button" onClick={next} disabled={pos === max} aria-label="Next page"><ChevronRight /></button>
        </div>
      </div>
    </section>
  );
};

export default BrandingFlipbook;
