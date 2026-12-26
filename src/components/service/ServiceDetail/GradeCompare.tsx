"use client";
/** Drag the handle to compare a photo as it leaves the camera with its finished grade. */
import { useRef, useState } from 'react';
import Image from 'next/image';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MoveHorizontal } from 'lucide-react';
import photo from '../../../../public/assets/img/photography/weaver.webp';

const GradeCompare = () => {
    const [pos, setPos] = useState(50);
    const frame = useRef<HTMLDivElement>(null);
    const sweep = useRef<gsap.core.Timeline | null>(null);

    // Sweeps across once when it scrolls into view, until the visitor takes over
    useGSAP(() => {
        gsap.registerPlugin(ScrollTrigger);
        const mm = gsap.matchMedia();
        mm.add('(prefers-reduced-motion: no-preference)', () => {
            const v = { p: 50 };
            const update = () => setPos(Math.round(v.p * 10) / 10);
            sweep.current = gsap.timeline({ scrollTrigger: { trigger: frame.current, start: 'top 55%', once: true }, defaults: { ease: 'power2.inOut', onUpdate: update } })
                .to(v, { p: 88, duration: 1.3 })
                .to(v, { p: 14, duration: 1.9 })
                .to(v, { p: 50, duration: 1.2 });
        });
        return () => mm.revert();
    }, { scope: frame });

    return (
        <div ref={frame} className="gc-frame" style={{ ['--gc-pos' as string]: `${pos}%` }}>
            <Image src={photo} alt="Weaver working at a handloom, shown before and after colour grading" className="sd-img-cover gc-final" sizes="(max-width: 1300px) 100vw, 1240px" />
            <div className="gc-raw" aria-hidden="true">
                <Image src={photo} alt="" className="sd-img-cover" sizes="(max-width: 1300px) 100vw, 1240px" />
            </div>
            <span className="gc-tag gc-tag-raw" aria-hidden="true">From the camera</span>
            <span className="gc-tag gc-tag-final" aria-hidden="true">Final grade</span>
            <span className="gc-handle" aria-hidden="true"><i><MoveHorizontal /></i></span>
            <input
                type="range"
                min={0}
                max={100}
                step={0.1}
                value={pos}
                onChange={(e) => { sweep.current?.kill(); setPos(Number(e.target.value)); }}
                aria-label="Compare the ungraded photo with the final grade"
                aria-valuetext={`${Math.round(pos)}% ungraded`}
            />
        </div>
    );
};

export default GradeCompare;
