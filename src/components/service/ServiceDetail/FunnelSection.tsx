"use client";
/**
 * Business Analytics: the sales funnel. Hovering, focusing or tapping a stage
 * shows the matching image in the frame beside it.
 */
import { useState } from "react";
import Image from "next/image";
import awareness from "../../../../public/assets/img/services/gen_digital.png";
import interest from "../../../../public/assets/img/services/gen_social.png";
import consideration from "../../../../public/assets/img/services/gen_content.png";
import conversion from "../../../../public/assets/img/services/digitalmarketing.webp";
import retention from "../../../../public/assets/img/services/service-process.webp";

const stages = [
  { name: "Awareness", metric: "Reach & impressions", text: "Which channels bring new people to your brand.", image: awareness },
  { name: "Interest", metric: "Engagement & clicks", text: "What content makes visitors stop and look closer.", image: interest },
  { name: "Consideration", metric: "Leads & sign-ups", text: "Where prospects compare, hesitate or leave.", image: consideration },
  { name: "Conversion", metric: "Sales & bookings", text: "The steps that turn a lead into a paying customer.", image: conversion },
  { name: "Retention", metric: "Repeat & referrals", text: "Who comes back, and what keeps them loyal.", image: retention },
];

const FunnelSection = () => {
  const [active, setActive] = useState(0);
  const current = stages[active]!;

  return (
    <section className="sd-section fn-section" aria-labelledby="fn-title">
      <div className="sd-container">
        <div className="fn-head">
          <span className="sd-eyebrow">Funnel analysis</span>
          <h2 className="sd-h2" id="fn-title">See every step of your <span className="sd-gradient-text">funnel</span></h2>
        </div>

        <div className="fn-grid">
          <ol className="fn-stages">
            {stages.map((s, i) => (
              <li key={s.name} style={{ ["--w" as string]: `${100 - i * 11}%` }}>
                <button
                  type="button"
                  className={`fn-stage ${i === active ? "is-active" : ""}`}
                  aria-pressed={i === active}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => setActive(i)}
                >
                  <span className="fn-num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="fn-name">{s.name}</span>
                  <span className="fn-metric">{s.metric}</span>
                </button>
              </li>
            ))}
          </ol>

          <figure className="fn-frame" aria-live="polite">
            {stages.map((s, i) => (
              <Image
                key={s.name}
                src={s.image}
                alt={i === active ? `${s.name} stage` : ""}
                className={`sd-img-cover fn-img ${i === active ? "is-active" : ""}`}
                sizes="(max-width: 991px) 100vw, 560px"
              />
            ))}
            <figcaption>
              <strong>{current.name}</strong>
              <span>{current.text}</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
};

export default FunnelSection;
