"use client";
import { useEffect, useState } from "react";
import { MarkDefs, MarkShapes, SPINE } from "@/components/service/MotionGraphics/LiroMark";
import "./preloader.scss";

/** The home hero sends this when its 3D room is ready (or can't be shown). */
export const HERO_READY = "liro:hero-ready";

/** Time for the mark to draw itself, and the longest anyone waits (both since the page was opened). */
const SHORTEST = 1100;
const LONGEST = 3200;
const LEAVE = 750;

/**
 * Opening screen on a full page load: the Liro mark grows, then the screen lifts away. It is
 * part of the server's HTML and moves by CSS alone, so it is there from the first paint.
 * Moving between pages doesn't show it. If scripts fail, preloader.scss removes it.
 */
const Preloader = () => {
    const [state, setState] = useState<"on" | "leaving" | "gone">("on");

    useEffect(() => {
        let leave = 0;
        let gone = 0;
        const done = () => {
            window.clearTimeout(leave);
            leave = window.setTimeout(() => {
                setState("leaving");
                gone = window.setTimeout(() => setState("gone"), LEAVE);
            }, Math.max(0, SHORTEST - performance.now()));
        };
        const cap = window.setTimeout(done, Math.max(0, LONGEST - performance.now()));
        const hero = document.querySelector(".liro-hero-stage") !== null;
        const finish = () => {
            window.clearTimeout(cap);
            done();
        };
        if (hero) window.addEventListener(HERO_READY, finish, { once: true });
        else if (document.readyState === "complete") finish();
        else window.addEventListener("load", finish, { once: true });
        return () => {
            [leave, gone, cap].forEach((t) => window.clearTimeout(t));
            window.removeEventListener(HERO_READY, finish);
            window.removeEventListener("load", finish);
        };
    }, []);

    if (state === "gone") return null;
    return (
        <div className={`liro-preloader ${state === "leaving" ? "is-leaving" : ""}`} aria-hidden="true">
            <noscript><style>{".liro-preloader{display:none!important}"}</style></noscript>
            <svg viewBox="0 0 608 884">
                <MarkDefs id="pre" />
                <mask id="pre-grow" maskUnits="userSpaceOnUse" x="-40" y="-20" width="700" height="940">
                    <path className="liro-preloader-spine" d={SPINE} pathLength={1} />
                </mask>
                <g className="liro-preloader-mark"><MarkShapes id="pre" /></g>
            </svg>
            <span className="liro-preloader-bar"><i /></span>
        </div>
    );
};

export default Preloader;
