import * as THREE from "three";

/** One camera position. The camera looks at `at` from the direction given by yaw and pitch. */
export type Key = {
    p: number;
    at: [number, number, number];
    yaw: number;
    pitch: number;
    fov: number;
    roll?: number;
} & (
    | { fit: [number, number] } // content size that must fit the free area beside the text
    | { full: number } // visible height at the target, centred on screen
    | { cover: [number, number] } // rectangle that must fill the whole screen
    | { shot: [number, number, number] } // ready-made: visible height, shiftX, shiftY
);

export type Frame = { x: number; y: number; z: number; yaw: number; pitch: number; fov: number; roll: number; height: number; shiftX: number; shiftY: number };
type Area = { x0: number; x1: number; y0: number; y1: number };

const view = (k: Key, aspect: number, area: Area): [number, number, number] => {
    if ("shot" in k) return k.shot;
    if ("full" in k) return [k.full, 0, 0];
    if ("cover" in k) return [Math.min(k.cover[1], k.cover[0] / aspect) * 0.9, 0, 0];
    const height = Math.max(k.fit[1] / (area.y1 - area.y0), k.fit[0] / ((area.x1 - area.x0) * aspect));
    return [height, 0.5 - (area.x0 + area.x1) / 2, 0.5 - (area.y0 + area.y1) / 2];
};

/**
 * Smooth path through the keys. Monotone cubic per channel: it flows through each key
 * without stopping, never overshoots, and rests wherever neighbouring keys match.
 */
export const buildPath = (keys: Key[], aspect: number, area: Area) => {
    const ps = keys.map((k) => k.p);
    const rows = keys.map((k) => {
        const [h, sx, sy] = view(k, aspect, area);
        return [...k.at, k.yaw, k.pitch, k.fov, k.roll ?? 0, Math.log(h), sx, sy];
    });
    const channels = rows[0]!.map((_, c) => rows.map((r) => r[c]!));
    const slopes = channels.map((v) => {
        const d = v.slice(1).map((x, i) => (x - v[i]!) / (ps[i + 1]! - ps[i]!));
        return v.map((_, i) => {
            const a = d[i - 1];
            const b = d[i];
            if (a === undefined || b === undefined || a * b <= 0) return 0;
            return (2 * a * b) / (a + b);
        });
    });
    return (p: number): Frame => {
        let i = 0;
        while (i < ps.length - 2 && p > ps[i + 1]!) i++;
        const len = ps[i + 1]! - ps[i]!;
        const t = THREE.MathUtils.clamp((p - ps[i]!) / len, 0, 1);
        const t2 = t * t;
        const t3 = t2 * t;
        const f = channels.map(
            (v, c) =>
                (2 * t3 - 3 * t2 + 1) * v[i]! + (t3 - 2 * t2 + t) * len * slopes[c]![i]! + (3 * t2 - 2 * t3) * v[i + 1]! + (t3 - t2) * len * slopes[c]![i + 1]!
        ) as [number, number, number, number, number, number, number, number, number, number];
        return { x: f[0], y: f[1], z: f[2], yaw: f[3], pitch: f[4], fov: f[5], roll: f[6], height: Math.exp(f[7]), shiftX: f[8], shiftY: f[9] };
    };
};
