"use client";
/**
 * Recent client work as a list of names beside one large picture. Hovering,
 * tapping or tabbing to a name shows its picture. Phones get a swipe row.
 */
import { useState } from 'react';
import Image from 'next/image';
import { featuredProjects } from '@/data/featuredProjects';

// The clients that are not already shown further up the page
const names = ['Hastham Naturals', 'Ragaa', 'Shireen Glitz', 'Nur-Maa', 'PG Associates', 'Youth Republic Party'];
const work = names.flatMap((n) => featuredProjects.filter((p) => p.title === n));

const WorkIndex = () => {
    const [active, setActive] = useState(0);
    return (
        <div className="mk-index">
            <ul>
                {work.map((p, i) => (
                    <li key={p.title}>
                        <button
                            type="button"
                            aria-pressed={i === active}
                            onPointerEnter={(e) => { if (e.pointerType === 'mouse') setActive(i); }}
                            onFocus={() => setActive(i)}
                            onClick={() => setActive(i)}
                        >
                            {p.title}
                        </button>
                        <div className="mk-index-card"><Image src={p.image} alt="" className="sd-img-cover" sizes="80vw" /></div>
                    </li>
                ))}
            </ul>
            <div className="mk-index-stage">
                {work.map((p, i) => (
                    <div key={p.title} className={i === active ? 'is-on' : ''} aria-hidden={i !== active}>
                        <Image src={p.image} alt={`${p.title} creative by Liro Studios`} className="sd-img-cover" sizes="560px" />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default WorkIndex;
