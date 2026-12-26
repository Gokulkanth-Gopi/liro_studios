/** The Liro mark as two vector shapes, so the stem and the leaf can move on their own. */
import { useId } from 'react';

export const STEM = 'M0 23H18C80 23 130 73 130 137V155L125 318L126 480V590C126 668 176 725 236 725H360C420 725 456 732 480 746C514 768 533 812 533 859C420 860 300 860 212 856C92 850 0 745 0 622Z';
/** The leaf's visible edge, for line drawings */
export const LEAF_LINE = 'M125 318C150 245 188 197 252 168L584 23L602 72C617 140 596 212 547 255C474 305 388 341 298 350L180 371C141 378 136 397 129 450L126 480';
/** The filled leaf tucks under the stem so no gap shows when it swings */
export const LEAF = `${LEAF_LINE}L70 440V350Z`;
/** Runs down the middle of the stem; a thick stroke along it reveals the stem */
export const SPINE = 'M65 0V622C65 722 130 792 232 792H560';

export const MarkDefs = ({ id }: { id: string }) => (
    <defs>
        <linearGradient id={`${id}s`} gradientUnits="userSpaceOnUse" x1="0" y1="23" x2="0" y2="860">
            <stop offset="0" stopColor="#349fdb" />
            <stop offset=".12" stopColor="#3190ce" />
            <stop offset=".38" stopColor="#3f479b" />
            <stop offset=".5" stopColor="#4459a5" />
            <stop offset=".66" stopColor="#4c72bf" />
            <stop offset="1" stopColor="#66b4e0" />
        </linearGradient>
        <linearGradient id={`${id}f`} gradientUnits="userSpaceOnUse" x1="120" y1="0" x2="500" y2="0">
            <stop offset="0" stopColor="#78d0e1" stopOpacity="0" />
            <stop offset="1" stopColor="#78d0e1" />
        </linearGradient>
        <linearGradient id={`${id}l`} gradientUnits="userSpaceOnUse" x1="125" y1="340" x2="600" y2="120">
            <stop offset="0" stopColor="#41618f" />
            <stop offset=".16" stopColor="#40806f" />
            <stop offset=".4" stopColor="#4fc03f" />
            <stop offset=".7" stopColor="#5ccc45" />
            <stop offset="1" stopColor="#74bd72" />
        </linearGradient>
    </defs>
);

/** `id` must match the MarkDefs it is drawn with */
export const MarkShapes = ({ id }: { id: string }) => (
    <>
        <path className="lm-leaf" d={LEAF} fill={`url(#${id}l)`} />
        <g className="lm-stem"><path d={STEM} fill={`url(#${id}s)`} /><path d={STEM} fill={`url(#${id}f)`} /></g>
    </>
);

const LiroMark = ({ className = '' }: { className?: string }) => {
    const id = useId();
    return (
        <svg className={`lm ${className}`} viewBox="0 0 608 884" aria-hidden="true">
            <MarkDefs id={id} />
            <MarkShapes id={id} />
        </svg>
    );
};

export default LiroMark;
