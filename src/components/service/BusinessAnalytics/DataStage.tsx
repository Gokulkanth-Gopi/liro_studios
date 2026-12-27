import { useId } from 'react';
import { LEAF, STEM } from '../MotionGraphics/LiroMark';

/**
 * One set of small Liro marks, four arrangements: scattered over its sources, lined up in one table,
 * stacked into a chart, then the one part to act on. The figures are an example.
 */
type Point = { x: number; y: number };

const SOURCES = ['Social', 'Website', 'Ads', 'Email'];
/** Marks each source adds to each of the eight weeks. Social is the one that grows. */
const WEEKS = [
    [0, 0, 1, 1, 1, 1, 2, 3],
    [1, 1, 1, 1, 1, 1, 1, 2],
    [1, 1, 0, 1, 1, 1, 2, 2],
    [0, 1, 1, 1, 1, 2, 2, 1],
];
const PER_SOURCE = 9;
/** Marks that arrive broken: doubled, missing or wrongly tagged. */
const BROKEN = new Set([2, 7, 13, 20, 24, 31]);

/** `mark` is the height of one mark, `pitch` the distance between two in a stack */
const SIZES = {
    wide: { w: 1160, h: 390, mark: 34, pitch: 39, left: 130, text: 16 },
    small: { w: 340, h: 290, mark: 23, pitch: 26, left: 66, text: 12 },
};

/** Repeatable scatter, so the server and the browser draw the same picture. */
const noise = (n: number) => {
    const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
    return s - Math.floor(s);
};

const build = (size: keyof typeof SIZES) => {
    const { w, h, mark, pitch, left } = SIZES[size];
    const wide = size === 'wide';
    const base = h - (wide ? 44 : 34);
    const right = w - (wide ? 40 : 14);
    const sourceAt = (s: number): Point =>
        wide ? { x: w * (0.14 + s * 0.24), y: h * 0.53 } : { x: w * (s % 2 ? 0.74 : 0.26), y: h * (s < 2 ? 0.3 : 0.79) };
    const rowY = (s: number) => h * (wide ? 0.2 : 0.2) + s * h * 0.2;
    const chartRight = wide ? w * 0.66 : right;
    const weekX = (k: number) => left * (wide ? 0.6 : 0.5) + ((k + 0.5) * (chartRight - left * 0.5)) / 8;

    const filled = Array.from({ length: 8 }, () => 0);
    const dots = SOURCES.flatMap((_, s) => {
        const weeks = WEEKS[s]!.flatMap((count, k) => Array.from({ length: count }, () => k));
        return weeks.map((k, i) => {
            const n = s * PER_SOURCE + i;
            const c = sourceAt(s);
            // Loosely three by three, each pushed off its place but never onto its neighbour
            const dx = ((i % 3) - 1) * (wide ? 76 : 42) + (noise(n) - 0.5) * (wide ? 44 : 22);
            const dy = (Math.floor(i / 3) - 1) * (wide ? 70 : 31) + (noise(n + 50) - 0.5) * (wide ? 34 : 7);
            const level = filled[k]!++;
            return {
                n,
                s,
                broken: BROKEN.has(n),
                at: [
                    { x: c.x + dx, y: c.y + dy },
                    { x: left + ((i + 0.5) * (right - left)) / PER_SOURCE, y: rowY(s) },
                    { x: weekX(k), y: base - mark / 2 - 8 - level * pitch },
                ] as Point[],
            };
        });
    });
    return { ...SIZES[size], wide, base, right, chartRight, sourceAt, rowY, weekX, dots };
};

const LAYOUT = { wide: build('wide'), small: build('small') };

/** The mark is drawn once per picture and reused; its centre sits at 0, 0. */
const MarkShape = ({ id }: { id: string }) => (
    <defs>
        <g id={id} transform="translate(-304 -442)">
            <path className="bap-leaf" d={LEAF} />
            <path className="bap-stem" d={STEM} />
        </g>
    </defs>
);
const markScale = (height: number) => `scale(${(height / 884).toFixed(4)})`;

/** One broken mark, for the line above the picture */
export const BrokenMark = () => {
    const id = useId();
    return (
        <svg className="bap-key-mark is-broken" viewBox="-330 -470 660 940">
            <MarkShape id={id} />
            <use href={`#${id}`} />
        </svg>
    );
};

const DataStage = ({ step, size }: { step: number; size: keyof typeof SIZES }) => {
    const id = useId();
    const l = LAYOUT[size];
    const show = (...steps: number[]) => (steps.includes(step) ? 'bap-layer is-on' : 'bap-layer');
    return (
        <svg className="bap-svg" viewBox={`0 0 ${l.w} ${l.h}`} data-step={step} fontSize={l.text} aria-hidden="true">
            <MarkShape id={id} />
            <g className={show(0)}>
                {SOURCES.map((name, s) => (
                    <text key={name} className="bap-strong" x={l.sourceAt(s).x} y={l.sourceAt(s).y - (l.wide ? 138 : 52)} textAnchor="middle">{name}</text>
                ))}
            </g>
            <g className={show(1)}>
                {SOURCES.map((name, s) => (
                    <g key={name}>
                        <line x1={l.wide ? 24 : 8} x2={l.right} y1={l.rowY(s) + l.h * 0.1} y2={l.rowY(s) + l.h * 0.1} />
                        <text className="bap-strong" x={l.wide ? 24 : 8} y={l.rowY(s)} dominantBaseline="central">{name}</text>
                    </g>
                ))}
            </g>
            <g className={show(2, 3)}>
                <line x1={l.wide ? 40 : 10} x2={l.chartRight + (l.wide ? 10 : 0)} y1={l.base} y2={l.base} />
                {WEEKS[0]!.map((_, k) => (
                    // eslint-disable-next-line react/no-array-index-key
                    <text key={k} x={l.weekX(k)} y={l.base + (l.wide ? 28 : 20)} textAnchor="middle">{l.wide ? `Week ${k + 1}` : k + 1}</text>
                ))}
            </g>
            {/* Named in the order they are stacked, top first */}
            <g className={show(2)}>
                {[...SOURCES].reverse().map((name, i) => (
                    <g key={name} className={`is-source-${SOURCES.indexOf(name)}`} transform={l.wide ? `translate(${l.w * 0.76} ${l.h * 0.3 + i * 46})` : `translate(${18 + i * 82} 20)`}>
                        <use href={`#${id}`} transform={markScale(l.wide ? 24 : 15)} />
                        <text x={l.wide ? 22 : 11} dominantBaseline="central">{name}</text>
                    </g>
                ))}
            </g>
            {l.dots.map((d) => {
                const p = d.at[Math.min(step, 2)]!;
                const state = `${step === 0 && d.broken ? 'is-broken' : ''} ${step === 3 && d.s !== 0 ? 'is-quiet' : ''}`;
                return (
                    <g key={d.n} className={`bap-dot is-source-${d.s} ${state}`} style={{ transform: `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`, transitionDelay: `${(d.n * 7) % 260}ms` }}>
                        <use href={`#${id}`} transform={markScale(l.mark)} />
                    </g>
                );
            })}
        </svg>
    );
};

export default DataStage;
