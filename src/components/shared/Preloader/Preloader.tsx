"use client";
import { useEffect, useState } from "react";
import { MarkDefs, MarkShapes, SPINE } from "@/components/service/MotionGraphics/LiroMark";
import "./preloader.scss";

/** Shortest time for the mark, counted from when the page was opened, and how long it takes to lift. */
const SHORTEST = 700;
const LEAVE = 450;

/**
 * Opening screen on a full page load: the Liro mark grows, then the screen lifts away as soon as
 * the page can be used. It never waits for the 3D or for images: those come in on the page itself.
 * It is part of the server's HTML and moves by CSS alone, so it is there from the first paint.
 * Moving between pages doesn't show it. If scripts fail, preloader.scss removes it.
 */
const Preloader = () => {
    const [state, setState] = useState<"on" | "leaving" | "gone">("on");

    useEffect(() => {
        let gone = 0;
        const leave = window.setTimeout(() => {
            setState("leaving");
            gone = window.setTimeout(() => setState("gone"), LEAVE);
        }, Math.max(0, SHORTEST - performance.now()));
        return () => [leave, gone].forEach((t) => window.clearTimeout(t));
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
