"use client";
/**
 * Brand book viewer (last section of the Branding page).
 *
 * Desktop: an open book showing two pages; Next/Prev turns a real leaf over the
 * spine (front = current right page, back = next left page).
 * Mobile: one page at a time with a short slide.
 * Keyboard: ← / → while the Previous or Next button has focus.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import Image, { StaticImageData } from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import page1 from "../../../../public/assets/img/project-img/page01.webp";
import page2 from "../../../../public/assets/img/project-img/page02.webp";
import page3 from "../../../../public/assets/img/project-img/page03.webp";
import page4 from "../../../../public/assets/img/project-img/page04.webp";
import page5 from "../../../../public/assets/img/project-img/page05.webp";
import page6 from "../../../../public/assets/img/project-img/page06.webp";
import "./brand-book.scss";

const pages: { src: StaticImageData; alt: string }[] = [
  { src: page1, alt: "Youth Republic Party brand book — cover" },
  { src: page2, alt: "Logo variations: primary, secondary, emblem and word mark" },
  { src: page3, alt: "Logo inspiration: the wolf and the raised fist" },
  { src: page4, alt: "Mockups: staff kit, ID card and member card" },
  { src: page5, alt: "Colour palette" },
  { src: page6, alt: "Typography: Impact and Helvetica" },
];

const TURN_MS = 900;
const spreads = Math.ceil(pages.length / 2);

const BrandingFlipbook = () => {
  const [spread, setSpread] = useState(0); // desktop: index of the open spread
  const [single, setSingle] = useState(0); // mobile: index of the page
  const [turning, setTurning] = useState<null | "next" | "prev">(null);
  const [mobile, setMobile] = useState(false);
  const timer = useRef<number>(0);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => {
      mq.removeEventListener("change", update);
      clearTimeout(timer.current);
    };
  }, []);

  const reduced = () => globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const go = useCallback(
    (dir: "next" | "prev") => {
      if (mobile) {
        setSingle((i) => Math.max(0, Math.min(pages.length - 1, i + (dir === "next" ? 1 : -1))));
        return;
      }
      if (turning) return;
      const target = spread + (dir === "next" ? 1 : -1);
      if (target < 0 || target >= spreads) return;
      if (reduced()) {
        setSpread(target);
        return;
      }
      setTurning(dir);
      timer.current = window.setTimeout(() => {
        setSpread(target);
        setTurning(null);
      }, TURN_MS);
    },
    [spread, turning, mobile],
  );

  const bookClass = turning ? `bb-book is-turning-${turning}` : "bb-book";

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go("next"); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go("prev"); }
  };

  const L = spread * 2; // left page index of the open spread
  // While turning, the pages underneath already show the destination side
  const underLeft = turning === "prev" ? L - 2 : L;
  const underRight = turning === "next" ? L + 3 : L + 1;
  // The turning leaf: next = current right page over to next left page;
  // prev = current left page back over to previous right page
  const leafFront = turning === "next" ? L + 1 : L - 1;
  const leafBack = turning === "next" ? L + 2 : L;

  const page = (i: number, sizes = "(max-width: 1200px) 45vw, 520px") =>
    pages[i] ? <Image src={pages[i].src} alt={pages[i].alt} sizes={sizes} className="bb-img" /> : <span className="bb-blank" />;

  const atStart = mobile ? single === 0 : spread === 0;
  const atEnd = mobile ? single === pages.length - 1 : spread === spreads - 1;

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

        {/* Desktop: open book */}
        <figure className={bookClass} style={{ ["--turn-ms" as string]: `${TURN_MS}ms` }}>
          <figcaption className="visually-hidden">
            Brand book, pages {L + 1} to {Math.min(L + 2, pages.length)} of {pages.length}
          </figcaption>
          <div className="bb-page bb-left">{page(underLeft)}</div>
          <div className="bb-page bb-right">{page(underRight)}</div>
          {turning && (
            <div className={`bb-leaf bb-leaf-${turning}`} aria-hidden="true">
              <div className="bb-leaf-face bb-leaf-front">{page(leafFront)}</div>
              <div className="bb-leaf-face bb-leaf-back">{page(leafBack)}</div>
            </div>
          )}
          <span className="bb-spine" aria-hidden="true" />
        </figure>

        {/* Mobile: one page */}
        <figure className="bb-single">
          <figcaption className="visually-hidden">
            Brand book, page {single + 1} of {pages.length}
          </figcaption>
          <div className="bb-single-track" style={{ transform: `translateX(${-single * 100}%)` }}>
            {pages.map((p, i) => (
              <div key={p.alt} className="bb-single-page" aria-hidden={i !== single}>
                <Image src={p.src} alt={p.alt} sizes="90vw" className="bb-img" />
              </div>
            ))}
          </div>
        </figure>

        {/* Arrow keys turn pages while either button has focus */}
        <div className="bb-controls">
          <button type="button" className="bb-btn" onClick={() => go("prev")} onKeyDown={onKey} aria-disabled={atStart} aria-label="Previous page">
            <ChevronLeft />
          </button>
          <p className="bb-count" aria-live="polite">
            <span className="bb-count-desktop">
              Pages {L + 1}–{Math.min(L + 2, pages.length)} <span>of {pages.length}</span>
            </span>
            <span className="bb-count-mobile">
              Page {single + 1} <span>of {pages.length}</span>
            </span>
          </p>
          <button type="button" className="bb-btn" onClick={() => go("next")} onKeyDown={onKey} aria-disabled={atEnd} aria-label="Next page">
            <ChevronRight />
          </button>
        </div>
      </div>
    </section>
  );
};

export default BrandingFlipbook;
