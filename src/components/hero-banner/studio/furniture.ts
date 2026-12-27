import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { drawing, fill, label } from "./draw";
import { box, mesh, puck } from "./models";
import { finish } from "./surface";

/** Procedurally built furniture and studio gear for the room. */

const { lerp } = THREE.MathUtils;
/** Repeatable random numbers, so the room looks the same on every visit. */
const dice = (seed: number) => () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
};
const wobble = (x: number, y: number, z: number) => Math.sin(x * 7.1 + z * 3.3) * Math.sin(y * 9.7 + x * 2.1) * Math.sin(z * 8.3 + y * 4.7);

export const matte = (color: string, roughness = 0.75) => new THREE.MeshStandardMaterial({ color, roughness });

export const cloth = (color: string, scale = 5) =>
    finish(new THREE.MeshPhysicalMaterial({ color, roughness: 0.95, sheen: 0.5, sheenRoughness: 0.55, sheenColor: new THREE.Color(color).lerp(new THREE.Color("#ffffff"), 0.5) }), "weave", { scale });

export const rod = (a: THREE.Vector3Tuple, b: THREE.Vector3Tuple, r: number, material: THREE.Material, r2 = r) => {
    const from = new THREE.Vector3(...a);
    const to = new THREE.Vector3(...b);
    const m = mesh(new THREE.CylinderGeometry(r2, r, from.distanceTo(to), 16, 5), material);
    m.position.copy(from).lerp(to, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.sub(from).normalize());
    return m;
};

const tube = (points: THREE.Vector3[], r: number, material: THREE.Material, closed = false, steps = points.length * 5) =>
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, closed), steps, r, 8, closed), material);

/** Turned shape standing on y, from [radius, height] pairs. */
export const turned = (points: [number, number][], segments = 56) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0001), y)), segments);

/* ------------------------------------------------------------ soft goods */

/**
 * Stuffed cushion: a rounded box that swells in the middle, sags into its corners and
 * creases a little, with piping sewn along its edges.
 */
export const cushion = (w: number, h: number, d: number, material: THREE.Material, options: { puff?: number; piping?: THREE.Material; knife?: boolean; seed?: number } = {}) => {
    const { puff = 0.035, piping = material, knife = false, seed = 1 } = options;
    const g = new THREE.Group();
    const r = Math.min(h, d) * (knife ? 0.49 : 0.3);
    const source = box(w, h, d, r, 0.045);
    const geo = mergeVertices(source, 1e-4);
    source.dispose();
    const p = geo.getAttribute("position");
    const v = new THREE.Vector3();
    // the thin direction is the one that swells most
    const flat = h <= d ? "y" : "z";
    for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const x = (2 * v.x) / w;
        const y = (2 * v.y) / h;
        const z = (2 * v.z) / d;
        const [across, thin] = flat === "y" ? [z, y] : [y, z];
        const middle = Math.max(0, 1 - x ** 4) * Math.max(0, 1 - across ** 4);
        v[flat] += Math.sign(thin) * Math.min(1, Math.abs(thin) * 1.4) * puff * middle;
        if (knife) v[flat] *= 0.35 + 0.65 * Math.sqrt(Math.max(0, (1 - x ** 6) * (1 - across ** 6)));
        // creases gather towards the edges
        const edge = Math.max(Math.abs(x), Math.abs(across)) ** 3;
        v[flat] += wobble(v.x * 2.6 + seed, v.y * 2, v.z * 2.6 + seed * 2) * 0.014 * (0.35 + edge);
        v.x += wobble(v.y * 3 + seed, v.z * 2.4, v.x) * 0.006;
        p.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    g.add(mesh(geo, material));
    const loop = (offset: number, inset: number) => {
        const [a, b] = [w / 2 - inset, (flat === "y" ? d : h) / 2 - inset];
        const c = Math.min(0.07, b * 0.4);
        const pts: THREE.Vector3[] = [];
        for (let k = 0; k < 4; k++) {
            const [sx, sy] = [[1, 1], [-1, 1], [-1, -1], [1, -1]][k] as [number, number];
            for (let i = 0; i <= 4; i++) {
                const t = (k + i / 4) * (Math.PI / 2);
                const x = sx * (a - c) + Math.cos(t) * c;
                const y = sy * (b - c) + Math.sin(t) * c;
                pts.push(flat === "y" ? new THREE.Vector3(x, offset, y) : new THREE.Vector3(x, y, offset));
            }
            // a few points along each straight side, so the curve stays straight
            const [ex, ey] = [[-1, 1], [-1, -1], [1, -1], [1, 1]][k] as [number, number];
            const last = pts[pts.length - 1]!;
            const next = k % 2 ? new THREE.Vector2(ex * a, ey * (b - c)) : new THREE.Vector2(ex * (a - c), ey * b);
            [0.33, 0.66].forEach((t) => {
                const q = last.clone();
                q.x = lerp(last.x, next.x, t);
                if (flat === "y") q.z = lerp(last.z, next.y, t);
                else q.y = lerp(last.y, next.y, t);
                pts.push(q);
            });
        }
        return tube(pts, 0.0085, piping, true, 110);
    };
    const thin = (flat === "y" ? h : d) / 2;
    if (knife) g.add(loop(0, 0.004));
    else g.add(loop(thin - r * 0.3, r * 0.27), loop(-thin + r * 0.3, r * 0.27));
    return g;
};

/** Throw blanket lying over a sofa arm, with folds and a fringe. */
const buildThrow = (material: THREE.Material, width: number, over: number, height: number) => {
    const g = new THREE.Group();
    const drop = 0.4;
    const r = 0.1;
    const path = (s: number): [number, number] => {
        const flat = over - r * 2;
        const arc = (Math.PI / 2) * r;
        if (s < drop) return [-over / 2, height - r - drop + s];
        s -= drop;
        if (s < arc) return [-over / 2 + r - Math.cos(s / r) * r, height - r + Math.sin(s / r) * r];
        s -= arc;
        if (s < flat) return [-over / 2 + r + s, height];
        s -= flat;
        if (s < arc) return [over / 2 - r + Math.sin(s / r) * r, height - r + Math.cos(s / r) * r];
        return [over / 2, height - r - (s - arc)];
    };
    const total = drop * 1.55 + over - r * 2 + Math.PI * r;
    const geo = new THREE.PlaneGeometry(1, 1, 64, 56);
    const p = geo.getAttribute("position");
    const place = (u: number, t: number) => {
        const [x, y] = path(t * total);
        const hang = Math.max(0, height - y);
        const fold = Math.sin(u * 21 + Math.sin(t * 5) * 0.8) * (0.006 + hang * 0.05);
        const out = 0.014 + Math.abs(fold);
        const side = x < 0 ? -1 : 1;
        const top = y > height - r * 0.5;
        return new THREE.Vector3(x + (top ? 0 : side * out), y + (top ? out : 0), (u - 0.5) * width * (1 - hang * 0.12) + Math.sin(t * 9) * 0.012);
    };
    for (let i = 0; i < p.count; i++) p.setXYZ(i, ...place(p.getX(i) + 0.5, p.getY(i) + 0.5).toArray());
    geo.computeVertexNormals();
    g.add(mesh(geo, material));
    const strands: THREE.BufferGeometry[] = [];
    const roll = dice(5);
    for (let i = 0; i <= 46; i++) {
        const top = place(i / 46, 0);
        const s = new THREE.CylinderGeometry(0.0045, 0.003, 0.075, 5);
        s.rotateZ((roll() - 0.5) * 0.3).rotateX((roll() - 0.5) * 0.3).translate(top.x, top.y - 0.035, top.z);
        strands.push(s);
    }
    g.add(mesh(mergeGeometries(strands), material));
    return g;
};

/** The cushions take a while to shape, so `pace` lets the page breathe between them. */
export const buildSofa = async (fabric: THREE.Material, accent: THREE.Material, second: THREE.Material, blanket: THREE.Material, wood: THREE.Material, pace: () => Promise<void>) => {
    const g = new THREE.Group();
    g.add(mesh(box(3.06, 0.24, 1.02, 0.05, 0.07), fabric, 0, 0.27, 0));
    g.add(mesh(box(3.08, 0.78, 0.24, 0.09, 0.07), fabric, 0, 0.58, -0.48));
    for (const [i, x] of [-1.62, 1.62].entries()) {
        await pace();
        const arm = cushion(0.27, 0.54, 1.12, fabric, { puff: 0.012, seed: 11 + i });
        arm.position.set(x, 0.45, 0);
        g.add(arm);
    }
    for (const [i, x] of [-1, 0, 1].entries()) {
        await pace();
        const seat = cushion(0.985, 0.22, 0.88, fabric, { puff: 0.04, seed: i + 1 });
        seat.position.set(x, 0.5, 0.08);
        g.add(seat);
        await pace();
        const back = cushion(0.95, 0.54, 0.22, fabric, { puff: 0.055, seed: i + 5 });
        back.position.set(x, 0.86, -0.25);
        back.rotation.x = -0.16;
        g.add(back);
    }
    await pace();
    g.add(mesh(box(0.98, 0.24, 0.95, 0.05, 0.07), fabric, -1, 0.27, 0.92));
    const chaise = cushion(0.985, 0.22, 0.97, fabric, { puff: 0.04, seed: 9 });
    chaise.position.set(-1, 0.5, 0.95);
    g.add(chaise);
    await pace();
    const pillow = cushion(0.52, 0.5, 0.2, accent, { puff: 0.05, knife: true, seed: 3 });
    pillow.position.set(1.18, 0.86, -0.02);
    pillow.rotation.set(-0.32, -0.28, 0.1);
    await pace();
    const pillow2 = cushion(0.46, 0.44, 0.18, second, { puff: 0.05, knife: true, seed: 4 });
    pillow2.position.set(-1.2, 0.84, 0.0);
    pillow2.rotation.set(-0.34, 0.3, -0.14);
    await pace();
    const wrap = buildThrow(blanket, 0.56, 0.3, 0.735);
    wrap.position.set(1.62, 0, 0.12);
    g.add(pillow, pillow2, wrap);
    [[-1.55, 0.4], [1.55, 0.4], [1.55, -0.48], [-1.55, -0.48], [-0.62, 1.28], [-1.4, 1.28]].forEach(([x = 0, z = 0]) =>
        g.add(rod([x, 0, z], [x * 0.985, 0.17, z * 0.97], 0.02, wood, 0.032))
    );
    return g;
};

export const buildCarpet = (w: number, d: number, material: THREE.Material, border: THREE.Material) => {
    const g = new THREE.Group();
    g.add(mesh(box(w, 0.026, d, 0.012, 0.055), material, 0, 0.013, 0));
    [-1, 1].forEach((s) => g.add(mesh(box(0.05, 0.004, d - 0.3, 0.002, 0.1), border, s * (w / 2 - 0.16), 0.0275, 0), mesh(box(w - 0.27, 0.004, 0.05, 0.002, 0.1), border, 0, 0.0275, s * (d / 2 - 0.16))));
    const roll = dice(3);
    const strands: THREE.BufferGeometry[] = [];
    [-1, 1].forEach((s) => {
        for (let i = 0; i < 90; i++) {
            const c = new THREE.CylinderGeometry(0.006, 0.0035, 0.09, 5).rotateZ(Math.PI / 2);
            c.rotateY((roll() - 0.5) * 0.7).translate(s * (w / 2 + 0.04), 0.008, (i / 89 - 0.5) * (d - 0.06));
            strands.push(c);
        }
    });
    g.add(mesh(mergeGeometries(strands), border));
    return g;
};

/* ---------------------------------------------------------------- plants */

/** Pale midrib and side veins, painted on every leaf. */
const leafTexture = () => {
    const t = drawing(256, 128, (c) => {
        fill(c, "#d9e8cf", 0, 0, 256, 128);
        const shade = c.createLinearGradient(0, 0, 256, 0);
        shade.addColorStop(0, "rgba(110,150,90,0.55)");
        shade.addColorStop(1, "rgba(255,255,255,0.25)");
        c.fillStyle = shade;
        c.fillRect(0, 0, 256, 128);
        c.strokeStyle = "rgba(255,255,235,0.55)";
        c.lineWidth = 2;
        for (let i = 0; i < 11; i++) {
            const x = 8 + i * 22;
            [-1, 1].forEach((s) => {
                c.beginPath();
                c.moveTo(x, 64);
                c.quadraticCurveTo(x + 20, 64 + s * 26, x + 46, 64 + s * 62);
                c.stroke();
            });
        }
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(0, 64);
        c.lineTo(256, 64);
        c.stroke();
    });
    return t;
};
let leafMap: THREE.Texture | null = null;
export const leafMaterial = (color: string) => {
    // shared by all plants of one room; freed with the first material that is disposed
    const map = (leafMap ??= leafTexture());
    map.addEventListener("dispose", () => (leafMap = null));
    const m = new THREE.MeshPhysicalMaterial({ color, map, roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.4, side: THREE.DoubleSide, vertexColors: true });
    return m;
};

/** One leaf lying along +x: pointed, folded along its midrib, drooping towards the tip. */
const leafBlade = (length: number, width: number, droop: number, fold: number, tone: number) => {
    const g = new THREE.PlaneGeometry(1, 1, 12, 6);
    const p = g.getAttribute("position");
    const color = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
        const u = p.getX(i) + 0.5;
        const v = p.getY(i) * 2;
        const half = width * Math.sin(Math.PI * u ** 0.72) ** 0.85 * (1 - 0.15 * u);
        const wave = Math.sin(u * 13 + v) * 0.012 * Math.abs(v) * length;
        p.setXYZ(i, length * (u - droop * 0.18 * u * u), length * (0.16 * u - droop * u * u) + Math.abs(v) * half * fold + wave, -v * half);
        const k = tone * (0.86 + 0.2 * u);
        color.set([k, k, k * 0.92], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(color, 3));
    g.computeVertexNormals();
    return g;
};

/** Leafy pot plant: leaves spiral up around the middle on arching stalks. */
export const buildPlant = (height: number, leaves: number, leafMat: THREE.Material, potMat: THREE.Material, stemMat: THREE.Material, seed = 1) => {
    const g = new THREE.Group();
    const roll = dice(seed * 97 + leaves);
    g.add(mesh(turned([[0, 0], [0.15, 0], [0.165, 0.012], [0.2, 0.2], [0.226, 0.36], [0.24, 0.365], [0.243, 0.41], [0.235, 0.418], [0.222, 0.414], [0.215, 0.36]]), potMat));
    const soil = mesh(new THREE.CircleGeometry(0.217, 40).rotateX(-Math.PI / 2), finish(matte("#4a3a30", 1), "pile", { scale: 3 }), 0, 0.37, 0);
    g.add(soil);
    const blades: THREE.BufferGeometry[] = [];
    const stalks: THREE.BufferGeometry[] = [];
    for (let i = 0; i < leaves; i++) {
        const t = i / leaves;
        const a = i * 2.4 + roll() * 0.5;
        const up = 0.5 + t * height + roll() * 0.06;
        const reach = lerp(0.24, 0.08, t) * (0.8 + roll() * 0.5);
        const base = new THREE.Vector3(Math.cos(a) * reach, up, Math.sin(a) * reach);
        const root = new THREE.Vector3(Math.cos(a) * 0.05, 0.36, Math.sin(a) * 0.05);
        const bend = root.clone().lerp(base, 0.55).setY(lerp(0.36, up, 0.75));
        stalks.push(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(root, bend, base), 10, 0.0075, 6));
        const blade = leafBlade(lerp(0.46, 0.34, t) * (0.85 + roll() * 0.3), lerp(0.115, 0.09, t), 0.35 + roll() * 0.4, 0.16 + roll() * 0.15, 0.78 + roll() * 0.3);
        blade.rotateX((roll() - 0.5) * 0.5).rotateZ(lerp(-0.05, 0.75, t)).rotateY(-a).translate(base.x, base.y, base.z);
        blades.push(blade);
    }
    g.add(mesh(mergeGeometries(blades), leafMat), mesh(mergeGeometries(stalks), stemMat));
    [...blades, ...stalks].forEach((b) => b.dispose());
    return g;
};

/* ----------------------------------------------------------- studio gear */

export const buildTripod = (height: number, spread: number, metal: THREE.Material, steel: THREE.Material) => {
    const g = new THREE.Group();
    const hub = height * 0.5;
    g.add(rod([0, height * 0.3, 0], [0, hub + 0.05, 0], 0.026, metal), rod([0, hub, 0], [0, height, 0], 0.018, steel));
    g.add(mesh(new THREE.CylinderGeometry(0.044, 0.05, 0.1, 24, 2), metal, 0, hub, 0), mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.05, 24), metal, 0, height * 0.31, 0));
    const knob = mesh(puck(0.024, 0.035, 0.008), metal, 0, hub, 0.045);
    g.add(knob);
    for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.4;
        const [c, s] = [Math.cos(a), Math.sin(a)];
        const leg = (t: number): THREE.Vector3Tuple => [c * lerp(0.04, spread, t), lerp(hub, 0.02, t), s * lerp(0.04, spread, t)];
        g.add(rod(leg(0), leg(0.58), 0.02, metal), rod(leg(0.5), leg(1), 0.0135, steel));
        const clamp = rod(leg(0.54), leg(0.62), 0.027, metal);
        const foot = mesh(new THREE.SphereGeometry(0.026, 16, 10), metal, ...leg(0.99));
        const brace = rod([c * 0.03, height * 0.31, s * 0.03], leg(0.42), 0.007, steel);
        g.add(clamp, foot, brace);
    }
    return g;
};

/** Diffuser cloth: brightest in the middle, as a real softbox is. */
const diffuserGlow = () =>
    drawing(128, 128, (c) => {
        const r = c.createRadialGradient(64, 64, 4, 64, 64, 92);
        r.addColorStop(0, "#ffffff");
        r.addColorStop(0.5, "#e9e4da");
        r.addColorStop(1, "#8f8a82");
        c.fillStyle = r;
        c.fillRect(0, 0, 128, 128);
    });

export const buildSoftbox = (fabric: THREE.Material, metal: THREE.Material, steel: THREE.Material, glow: THREE.MeshStandardMaterial) => {
    const g = new THREE.Group();
    const [back, front, z0, z1] = [0.13, 0.45, -0.24, 0.2];
    // four sails, each pulled slightly inwards between its rods
    for (let k = 0; k < 4; k++) {
        const geo = new THREE.PlaneGeometry(1, 1, 14, 10);
        const p = geo.getAttribute("position");
        for (let i = 0; i < p.count; i++) {
            const u = p.getX(i) * 2;
            const t = p.getY(i) + 0.5;
            const half = lerp(back, front, t);
            const sag = (1 - u * u) * Math.sin(t * Math.PI) * 0.035;
            p.setXYZ(i, u * half, half - sag, lerp(z0, z1, t));
        }
        geo.computeVertexNormals();
        geo.rotateZ((k * Math.PI) / 2);
        g.add(mesh(geo, fabric));
        const [sx, sy] = [[1, 1], [-1, 1], [-1, -1], [1, -1]][k] as [number, number];
        g.add(rod([sx * back, sy * back, z0], [sx * front, sy * front, z1], 0.009, metal));
        const lip = mesh(box(0.92, 0.035, 0.05, 0.008), fabric);
        lip.position.set(k % 2 ? sx * front : 0, k % 2 ? 0 : sy * front, z1 + 0.012);
        lip.rotation.z = k % 2 ? Math.PI / 2 : 0;
        g.add(lip);
    }
    if (!glow.emissiveMap) glow.emissiveMap = diffuserGlow();
    const geo = new THREE.PlaneGeometry(0.87, 0.87, 16, 16);
    const p = geo.getAttribute("position");
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.02 * Math.cos(p.getX(i) * 3.4) * Math.cos(p.getY(i) * 3.4));
    geo.computeVertexNormals();
    const face = mesh(geo, glow, 0, 0, z1 - 0.012);
    face.castShadow = face.receiveShadow = false;
    g.add(face, mesh(puck(0.15, 0.05, 0.012), steel, 0, 0, z0 - 0.04), mesh(box(0.2, 0.24, 0.3, 0.03), metal, 0, 0, z0 - 0.18));
    for (let i = 0; i < 5; i++) g.add(mesh(box(0.206, 0.008, 0.16, 0.003), steel, 0, 0.07 - i * 0.034, z0 - 0.2));
    g.add(mesh(puck(0.03, 0.03, 0.008).rotateY(Math.PI), steel, 0.04, -0.03, z0 - 0.33));
    // bracket that holds it on the stand
    g.add(rod([0.12, 0, z0 - 0.16], [0.12, -0.2, z0 - 0.1], 0.01, steel), rod([-0.12, 0, z0 - 0.16], [-0.12, -0.2, z0 - 0.1], 0.01, steel), rod([-0.12, -0.2, z0 - 0.1], [0.12, -0.2, z0 - 0.1], 0.012, steel));
    return g;
};

/** Paper backdrop: hangs from a roll, then curves out along the floor. */
export const buildBackdrop = (paper: THREE.Material, metal: THREE.Material, width: number, drop: number, run: number) => {
    const g = new THREE.Group();
    const tape = matte("#f2efe6", 0.8);
    const r = 0.7;
    const arc = (Math.PI / 2) * r;
    const total = drop - r + arc + run - r;
    const geo = new THREE.PlaneGeometry(width, total, 64, 116);
    const p = geo.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i);
        let s = total / 2 - p.getY(i);
        let y: number;
        let z = 0;
        // hanging paper is never quite flat
        const ripple = Math.sin(x * 2.3 + s * 0.7) * 0.007 + Math.sin(x * 5.1 - s) * 0.003;
        if (s < drop - r) y = drop - s;
        else if ((s -= drop - r) < arc) {
            y = r - Math.sin(s / r) * r;
            z = r - Math.cos(s / r) * r;
        } else {
            y = 0;
            z = r + s - arc;
        }
        p.setXYZ(i, x, y + 0.012, z + ripple * Math.min(1, y * 2));
    }
    geo.computeVertexNormals();
    g.add(mesh(geo, paper));
    const roll = mesh(new THREE.CylinderGeometry(0.075, 0.075, width + 0.1, 32, 16).rotateZ(Math.PI / 2), paper, 0, drop + 0.05, -0.055);
    g.add(roll, mesh(new THREE.CylinderGeometry(0.026, 0.026, width + 0.36, 16).rotateZ(Math.PI / 2), metal, 0, drop + 0.05, -0.055));
    [-1, 1].forEach((s) => {
        g.add(mesh(box(0.05, 0.16, 0.14, 0.012), metal, s * (width / 2 + 0.13), drop + 0.06, -0.1));
        // tape on the floor
        g.add(mesh(box(0.2, 0.004, 0.09, 0.0015), tape, s * (width / 2 - 0.12), 0.0155, drop - r + 0.02 + run - drop));
    });
    return g;
};

/* ------------------------------------------------------------- furniture */

export type DeskParts = { white: THREE.Material; wood: THREE.Material; dark: THREE.Material; steel: THREE.Material; felt: THREE.Material; accent: THREE.Material; screens: THREE.MeshStandardMaterial[] };

export const buildMug = (material: THREE.Material, coffee: THREE.Material) => {
    const g = new THREE.Group();
    g.add(mesh(turned([[0, 0], [0.036, 0], [0.042, 0.006], [0.044, 0.09], [0.0425, 0.094], [0.04, 0.09], [0.038, 0.05]], 40), material));
    g.add(mesh(new THREE.TorusGeometry(0.026, 0.0065, 10, 28, Math.PI * 1.1).rotateZ(-Math.PI / 2 - 0.15), material, 0.044, 0.048, 0));
    g.add(mesh(new THREE.CircleGeometry(0.0395, 32).rotateX(-Math.PI / 2), coffee, 0, 0.078, 0));
    return g;
};

export const buildDesk = ({ white, wood, dark, steel, felt, accent, screens }: DeskParts) => {
    const g = new THREE.Group();
    g.add(mesh(box(2.7, 0.055, 1, 0.012, 0.055), wood, 0, 0.838, 0));
    // drawer unit with real gaps between the fronts
    g.add(mesh(box(0.58, 0.74, 0.82, 0.01, 0.1), white, 1, 0.43, -0.01));
    [[0.19, 0.27], [0.45, 0.22], [0.685, 0.22]].forEach(([y = 0, h = 0]) => {
        g.add(mesh(box(0.56, h, 0.022, 0.006, 0.1), white, 1, y, 0.412));
        g.add(mesh(box(0.16, 0.012, 0.012, 0.004), steel, 1, y + h * 0.28, 0.444), mesh(box(0.012, 0.012, 0.02, 0.003), steel, 0.93, y + h * 0.28, 0.43), mesh(box(0.012, 0.012, 0.02, 0.003), steel, 1.07, y + h * 0.28, 0.43));
    });
    // steel frame on the other side
    [-0.4, 0.4].forEach((z) => g.add(mesh(box(0.045, 0.81, 0.045, 0.006, 0.1), dark, -1.27, 0.405, z)));
    g.add(mesh(box(0.045, 0.045, 0.8, 0.006, 0.1), dark, -1.27, 0.04, 0), mesh(box(1.9, 0.05, 0.03, 0.006, 0.15), dark, -0.3, 0.78, -0.4));

    [-0.62, 0.48].forEach((x, i) => {
        const m = new THREE.Group();
        m.add(mesh(box(1.02, 0.6, 0.028, 0.012), dark, 0, 0.5, 0), mesh(box(0.5, 0.32, 0.05, 0.02), dark, 0, 0.48, -0.03));
        const s = mesh(new THREE.PlaneGeometry(0.985, 0.554), screens[i]!, 0, 0.506, 0.0152);
        s.castShadow = false;
        m.add(s, mesh(box(0.07, 0.42, 0.022, 0.008), steel, 0, 0.22, -0.065), mesh(box(0.3, 0.012, 0.2, 0.005), steel, 0, 0.007, -0.03));
        m.add(mesh(new THREE.SphereGeometry(0.005, 8, 6), accent, 0.44, 0.212, 0.0155));
        m.position.set(x, 0.866, -0.2);
        m.rotation.y = i ? -0.16 : 0.16;
        g.add(m);
    });

    g.add(mesh(box(1.15, 0.006, 0.42, 0.003, 0.07), felt, -0.06, 0.869, 0.24));
    // keyboard with separate keys
    const keys = new THREE.Group();
    keys.add(mesh(box(0.62, 0.016, 0.2, 0.006), steel, 0, 0.008, 0));
    const cap = box(0.033, 0.014, 0.03, 0.004);
    const all = new THREE.InstancedMesh(cap, white, 75);
    const o = new THREE.Object3D();
    for (let i = 0; i < 75; i++) {
        o.position.set(-0.28 + (i % 15) * 0.04, 0.022, -0.073 + Math.floor(i / 15) * 0.0365);
        o.updateMatrix();
        all.setMatrixAt(i, o.matrix);
    }
    all.receiveShadow = true;
    keys.add(all);
    keys.position.set(-0.18, 0.872, 0.25);
    g.add(keys);
    const mouse = mesh(new THREE.SphereGeometry(1, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2), white, 0.33, 0.872, 0.27);
    mouse.scale.set(0.034, 0.03, 0.058);
    g.add(mouse, mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.006, 16).rotateZ(Math.PI / 2), dark, 0.33, 0.899, 0.245));
    const mug = buildMug(accent, matte("#3b2417", 0.2));
    mug.position.set(0.72, 0.866, 0.24);
    mug.rotation.y = 0.6;
    g.add(mug);
    // notebook and pen
    const book = new THREE.Group();
    book.add(mesh(box(0.2, 0.018, 0.27, 0.004), accent, 0, 0.009, 0), mesh(box(0.194, 0.012, 0.272, 0.001), white, 0.004, 0.009, 0));
    const pen = rod([-0.06, 0.024, -0.08], [0.05, 0.024, 0.09], 0.0045, dark);
    book.add(pen);
    book.position.set(-1.05, 0.866, 0.2);
    book.rotation.y = 0.22;
    g.add(book);
    // cable falling behind the desk
    g.add(tube([new THREE.Vector3(-0.6, 0.9, -0.3), new THREE.Vector3(-0.58, 0.87, -0.47), new THREE.Vector3(-0.5, 0.6, -0.53), new THREE.Vector3(-0.42, 0.25, -0.52), new THREE.Vector3(-0.3, 0.02, -0.5)], 0.007, dark));
    return g;
};

export const buildChair = (seat: THREE.Material, dark: THREE.Material, steel: THREE.Material) => {
    const g = new THREE.Group();
    const pad = cushion(0.6, 0.11, 0.56, seat, { puff: 0.022, seed: 2 });
    pad.position.set(0, 0.56, 0);
    g.add(pad, mesh(box(0.5, 0.035, 0.46, 0.015), dark, 0, 0.488, 0));
    // back curves round the sitter
    const back = cushion(0.54, 0.66, 0.1, seat, { puff: 0.022, seed: 6 });
    back.traverse((n) => {
        const geo = (n as THREE.Mesh).geometry as THREE.BufferGeometry | undefined;
        if (!geo) return;
        const p = geo.getAttribute("position");
        for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - p.getX(i) ** 2 * 0.75 - Math.cos(p.getY(i) * 4) * 0.03);
        geo.computeVertexNormals();
    });
    back.position.set(0, 1.02, 0.33);
    back.rotation.x = 0.14;
    g.add(back);
    g.add(tube([new THREE.Vector3(0, 0.48, 0.1), new THREE.Vector3(0, 0.5, 0.32), new THREE.Vector3(0, 0.66, 0.4), new THREE.Vector3(0, 0.95, 0.42)], 0.022, dark));
    [-1, 1].forEach((s) => {
        g.add(tube([new THREE.Vector3(s * 0.22, 0.49, 0.05), new THREE.Vector3(s * 0.34, 0.5, 0.06), new THREE.Vector3(s * 0.355, 0.62, 0.05), new THREE.Vector3(s * 0.355, 0.76, 0.03)], 0.014, dark));
        g.add(mesh(box(0.065, 0.028, 0.27, 0.012), dark, s * 0.355, 0.775, -0.02));
    });
    g.add(rod([0, 0.1, 0], [0, 0.32, 0], 0.034, dark), rod([0, 0.3, 0], [0, 0.48, 0], 0.02, steel));
    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const [c, s] = [Math.cos(a), Math.sin(a)];
        g.add(rod([0, 0.125, 0], [c * 0.31, 0.085, s * 0.31], 0.026, dark, 0.015));
        const castor = new THREE.Group();
        [-1, 1].forEach((k) => castor.add(mesh(puck(0.031, 0.018, 0.006), dark, 0, 0.032, k * 0.012 - 0.009)));
        castor.position.set(c * 0.31, 0, s * 0.31);
        castor.rotation.y = i * 1.7;
        g.add(castor);
    }
    return g;
};

export const buildFloorLamp = (shade: THREE.Material, metal: THREE.Material, bulb: THREE.Material) => {
    const g = new THREE.Group();
    g.add(mesh(turned([[0, 0], [0.19, 0], [0.2, 0.008], [0.195, 0.024], [0.05, 0.036], [0.02, 0.06], [0, 0.06]]), metal), rod([0, 0.04, 0], [0, 1.62, 0], 0.012, metal));
    const cover = mesh(new THREE.CylinderGeometry(0.19, 0.29, 0.36, 72, 12, true), shade, 0, 1.68, 0);
    cover.castShadow = false;
    g.add(cover);
    [[0.19, 1.86], [0.29, 1.5]].forEach(([r = 0, y = 0]) => {
        const rim = mesh(new THREE.TorusGeometry(r, 0.005, 8, 72).rotateX(Math.PI / 2), metal, 0, y, 0);
        rim.castShadow = false;
        g.add(rim);
    });
    const glow = mesh(new THREE.SphereGeometry(0.042, 24, 16), bulb, 0, 1.69, 0);
    glow.castShadow = false;
    g.add(glow, rod([0.05, 1.6, 0], [0.05, 1.4, 0], 0.0022, metal), mesh(new THREE.SphereGeometry(0.009, 12, 8), metal, 0.05, 1.395, 0));
    // cord across the floor
    g.add(tube([new THREE.Vector3(-0.15, 0.012, 0.1), new THREE.Vector3(-0.3, 0.006, 0.02), new THREE.Vector3(-0.4, 0.006, -0.25), new THREE.Vector3(-0.25, 0.006, -0.6), new THREE.Vector3(-0.42, 0.006, -0.95)], 0.006, metal));
    return g;
};

/** Hardback standing on its lower edge: cover boards round a block of pages. */
export const buildBook = (thick: number, height: number, depth: number, cover: THREE.Material, pages: THREE.Material) => {
    const g = new THREE.Group();
    g.add(mesh(box(thick - 0.012, height - 0.016, depth - 0.012, 0.001), pages, 0, height / 2, -0.004));
    [-1, 1].forEach((s) => g.add(mesh(box(0.007, height, depth, 0.002), cover, s * (thick / 2 - 0.0035), height / 2, 0)));
    g.add(mesh(box(thick, height, 0.009, 0.004), cover, 0, height / 2, depth / 2 - 0.004));
    g.add(mesh(box(thick + 0.001, 0.012, 0.0095, 0.001), pages, 0, height * 0.8, depth / 2 - 0.0036), mesh(box(thick + 0.001, 0.006, 0.0095, 0.001), pages, 0, height * 0.74, depth / 2 - 0.0036));
    return g;
};

/** Slatted wooden crate with nails, open between the boards. */
export const buildCrate = (w: number, h: number, d: number, wood: THREE.Material, steel: THREE.Material) => {
    const g = new THREE.Group();
    const t = 0.02;
    const rows = 3;
    const gap = 0.014;
    const each = (h - gap * (rows - 1)) / rows;
    const heads: THREE.BufferGeometry[] = [];
    for (let i = 0; i < rows; i++) {
        const y = each / 2 + i * (each + gap);
        [-1, 1].forEach((s) => {
            g.add(mesh(box(w, each, t, 0.004, 0.07), wood, 0, y, s * (d / 2 - t / 2)), mesh(box(t, each, d - t * 2, 0.004, 0.07), wood, s * (w / 2 - t / 2), y, 0));
            [-1, 1].forEach((k) => heads.push(new THREE.SphereGeometry(0.0065, 10, 6).scale(1, 1, 0.4).translate(k * (w / 2 - 0.035), y, (s * d) / 2)));
        });
    }
    for (let i = 0; i < 4; i++) g.add(mesh(box(w, t, d / 4 - 0.008, 0.004, 0.07), wood, 0, h + t / 2, -d / 2 + (i + 0.5) * (d / 4)));
    g.add(mesh(box(w - 0.06, 0.02, d - 0.06, 0.004), wood, 0, 0.02, 0));
    g.add(mesh(mergeGeometries(heads), steel));
    return g;
};

export const buildTable = (wood: THREE.Material, dark: THREE.Material) => {
    const g = new THREE.Group();
    g.add(mesh(puck(0.52, 0.036, 0.014).rotateX(-Math.PI / 2), wood, 0, 0.424, 0), mesh(puck(0.38, 0.026, 0.01).rotateX(-Math.PI / 2), wood, 0, 0.14, 0));
    for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.6;
        const [c, s] = [Math.cos(a), Math.sin(a)];
        g.add(rod([c * 0.44, 0, s * 0.44], [c * 0.36, 0.43, s * 0.36], 0.013, dark, 0.018));
    }
    return g;
};

export const buildLaptop = (body: THREE.Material, dark: THREE.Material, screen: THREE.Material) => {
    const g = new THREE.Group();
    g.add(mesh(box(0.48, 0.016, 0.33, 0.007), body, 0, 0.008, 0));
    const keys = new THREE.InstancedMesh(box(0.026, 0.004, 0.024, 0.0015), dark, 65);
    const o = new THREE.Object3D();
    for (let i = 0; i < 65; i++) {
        o.position.set(-0.186 + (i % 13) * 0.031, 0.017, -0.095 + Math.floor(i / 13) * 0.03);
        o.updateMatrix();
        keys.setMatrixAt(i, o.matrix);
    }
    keys.receiveShadow = true;
    g.add(keys, mesh(box(0.15, 0.002, 0.085, 0.0008), dark, 0, 0.0162, 0.105));
    const lid = new THREE.Group();
    lid.add(mesh(box(0.48, 0.32, 0.011, 0.005), body, 0, 0.16, 0), mesh(box(0.462, 0.3, 0.002, 0.0008), dark, 0, 0.162, 0.0056));
    const face = mesh(new THREE.PlaneGeometry(0.442, 0.276), screen, 0, 0.165, 0.0072);
    face.castShadow = false;
    lid.add(face);
    lid.position.set(0, 0.016, -0.16);
    lid.rotation.x = -0.3;
    g.add(lid);
    return g;
};

/** Film slate leaning back, its clapper half open. */
export const buildSlate = (dark: THREE.Material, white: THREE.Material, steel: THREE.Material, accent: string) => {
    const g = new THREE.Group();
    g.add(mesh(box(0.46, 0.34, 0.018, 0.006), dark, 0, 0.17, 0));
    const chalk = matte("#dfe4f2", 0.9);
    [0.08, 0.17, 0.26].forEach((y) => g.add(mesh(box(0.42, 0.0025, 0.0015, 0.0005), chalk, 0, y, 0.0095)));
    [-0.07, 0.07].forEach((x) => g.add(mesh(box(0.0025, 0.08, 0.0015, 0.0005), chalk, x, 0.04, 0.0095)));
    [0, 1].forEach((k) => {
        const bar = new THREE.Group();
        bar.add(mesh(box(0.46, 0.056, 0.022, 0.004), white, 0.23, 0.028, 0));
        for (let i = 0; i < 5; i++) {
            const s = new THREE.Shape();
            const lean = k ? 0.035 : -0.035;
            s.moveTo(0, 0).lineTo(0.045, 0).lineTo(0.045 + lean, 0.0565).lineTo(lean, 0.0565).closePath();
            const stripe = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.0236, bevelEnabled: false }), dark, 0.045 + i * 0.09, -0.0002, -0.0118);
            bar.add(stripe);
        }
        bar.add(mesh(puck(0.012, 0.005, 0.002), steel, 0.022, 0.028, 0.0115));
        bar.position.set(-0.23, 0.343 + k * 0.058, 0);
        bar.rotation.z = k * 0.3;
        g.add(bar);
    });
    const say = (text: string, h: number, x: number, y: number, color = "#eef2ff") => {
        const l = label(text, h, color);
        l.position.set(x, y, 0.0105);
        g.add(l);
    };
    say("LIRO STUDIOS", 0.05, 0, 0.3, accent);
    say("SCENE 1", 0.046, -0.1, 0.215);
    say("TAKE 3", 0.046, 0.12, 0.215);
    say("PRODUCT FILM", 0.042, 0, 0.125);
    return g;
};
