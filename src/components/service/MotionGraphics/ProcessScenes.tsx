/** One drawing per process step, all following the Liro mark from sketch to delivery. */
import { useId } from 'react';
import LiroMark, { LEAF, LEAF_LINE, MarkDefs, MarkShapes, STEM } from './LiroMark';

const Concept = () => (
    <div className="ms-concept">
        <svg aria-hidden="true" viewBox="-160 -60 960 1000" fill="none" stroke="currentColor">
            <g className="ms-rules"><circle cx="18" cy="136" r="113" /><circle cx="234" cy="622" r="235" /><circle cx="236" cy="618" r="108" /><path d="M-160 23H800M-160 860H800M0-60V940M126-60V940" /></g>
            <path className="ms-pencil" d={STEM} pathLength={1} />
            <path className="ms-pencil" d={LEAF_LINE} pathLength={1} />
        </svg>
        <div className="ms-chips"><i style={{ background: '#3f5493' }} /><i style={{ background: '#349fdb' }} /><i style={{ background: '#78d0e1' }} /><i style={{ background: '#69c45b' }} /></div>
    </div>
);

const Storyboard = () => (
    <ol className="ms-board">
        {['A dot lands', 'The stem grows', 'The leaf opens', 'It comes alive'].map((t, i) => (
            <li key={t}><div className={`is-${i + 1}`}>{i === 0 ? <b /> : <LiroMark />}</div>{t}</li>
        ))}
    </ol>
);

const Animate = () => {
    const id = useId();
    return (
        <svg aria-hidden="true" className="ms-animate" viewBox="-260 -200 1160 1130">
            <MarkDefs id={id} />
            <path className="ms-arc" d="M500 640A440 440 0 0 0 330 0" fill="none" />
            {[74, 52, 32, 15].map((r, i) => <path key={r} d={LEAF} fill={`url(#${id}l)`} opacity={0.14 + i * 0.12} transform={`rotate(${r} 118 400)`} />)}
            <MarkShapes id={id} />
        </svg>
    );
};

const Deliver = () => (
    <div className="ms-deliver">
        <div className="is-wide"><LiroMark /><span>16:9</span></div>
        <div className="is-square"><LiroMark /><span>1:1</span></div>
        <div className="is-tall"><LiroMark /><span>9:16</span></div>
    </div>
);

export const processScenes = [Concept, Storyboard, Animate, Deliver];
