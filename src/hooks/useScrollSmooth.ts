"use client";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useState } from "react";
import { gsap } from "gsap";

export default function useScrollSmooth() {
  const [isScrollSmooth] = useState<boolean>(true);

  useGSAP(() => {
    // Register plugins
    gsap.registerPlugin(ScrollSmoother, ScrollTrigger);

    const smoothWrapper = document.getElementById("smooth-wrapper");
    const smoothContent = document.getElementById("smooth-content");

    if (smoothWrapper && smoothContent && isScrollSmooth) {
      gsap.config({
        nullTargetWarn: false,
      });

      ScrollSmoother.create({
        // 1s catch-up (was 2s, which felt like lag on every page)
        smooth: 1,
        effects: true,
        smoothTouch: 0.1,
        normalizeScroll: false,
        ignoreMobileResize: true,
      });

      // Refresh ScrollTrigger after ScrollSmoother is created
      ScrollTrigger.refresh();
    }
  }, [isScrollSmooth]);
}