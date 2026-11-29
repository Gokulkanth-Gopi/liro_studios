"use client";
/**
 * Shared shell for the Privacy Policy and Terms & Conditions pages:
 * header, a readable single-column document with a contents list, footer.
 */
import Link from "next/link";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import useScrollSmooth from "@/hooks/useScrollSmooth";
import { useCursorAndBackground } from "@/hooks/useCursorAndBackground";
import BackToTop from "@/components/shared/BackToTop/BackToTop";
import HomeMainHeader from "@/layouts/headers/HomeMainHeader";
import MainFooter from "@/layouts/footers/MainFooter";

export interface LegalSection {
  id: string;
  title: string;
  body: React.ReactNode;
}

interface LegalPageProps {
  eyebrow: string;
  title: string;
  updated: string;
  intro: React.ReactNode;
  sections: LegalSection[];
}

const LegalPage = ({ eyebrow, title, updated, intro, sections }: LegalPageProps) => {
  useCursorAndBackground();
  useScrollSmooth();

  return (
    <>
      <div id="magic-cursor" className="cursor-bg-red-2">
        <div id="ball"></div>
      </div>
      <BackToTop />
      <HomeMainHeader />
      <div id="smooth-wrapper">
        <div id="smooth-content">
          <main className="sd-page lg-page">
            <div className="sd-container lg-container">
              <nav className="sd-crumb" aria-label="Breadcrumb">
                <Link href="/">Home</Link> / <span>{title}</span>
              </nav>
              <span className="sd-eyebrow">{eyebrow}</span>
              <h1 className="sd-h1 lg-title">{title}</h1>
              <p className="lg-updated">Last updated: {updated}</p>
              <div className="lg-intro">{intro}</div>

              <nav className="lg-toc" aria-label="On this page">
                <strong>On this page</strong>
                <ol>
                  {sections.map((s) => (
                    <li key={s.id}>
                      <a
                        href={`#${s.id}`}
                        onClick={(e) => {
                          const smoother = ScrollSmoother.get();
                          if (!smoother) return;
                          e.preventDefault();
                          smoother.scrollTo(`#${s.id}`, true, "top 110px");
                        }}
                      >
                        {s.title}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>

              {sections.map((s, i) => (
                <section key={s.id} id={s.id} className="lg-section" aria-labelledby={`${s.id}-h`}>
                  <h2 id={`${s.id}-h`}>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    {s.title}
                  </h2>
                  <div className="lg-body">{s.body}</div>
                </section>
              ))}
            </div>
          </main>
          <MainFooter />
        </div>
      </div>
    </>
  );
};

export default LegalPage;
