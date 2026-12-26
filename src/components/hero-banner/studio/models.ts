import * as THREE from "three";
import { finish } from "./surface";

/** Brand colours, taken from the Liro Studios logo. */
export const BRAND = {
    indigo: "#3f4fae",
    blue: "#3a97dc",
    sky: "#74cde4",
    green: "#58c83f",
    leaf: "#8adb6c",
    white: "#f5f8ff",
    ink: "#1b2142",
} as const;

export type ModelName = "logo" | "megaphone" | "phone" | "camera" | "browser" | "chart" | "brandkit";

/** Moulded plastic: a satin base under a clear coat, with the faint unevenness of a handled object. */
export const plastic = (color: string, extra: THREE.MeshPhysicalMaterialParameters = {}) =>
    finish(
        new THREE.MeshPhysicalMaterial({
            color,
            roughness: 0.42,
            metalness: 0,
            clearcoat: 0.6,
            clearcoatRoughness: 0.18,
            ...extra,
        }),
        "smudge"
    );

export const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
};

/**
 * Box with rounded edges. Flat faces are divided into cells no bigger than `cell`, because the
 * baked light is stored per vertex and needs points to land on.
 */
export const box = (w: number, h: number, d: number, r: number, cell = Math.max(w, h, d) / 5) => {
    const round = Math.min(r, w / 2.01, h / 2.01, d / 2.01);
    // tiny parts need fewer steps round their corners
    const CORNER = round < 0.006 ? 1 : round < 0.02 ? 2 : 4;
    const stops = (size: number) => {
        const half = size / 2;
        const inner = half - round;
        const out: number[] = [];
        for (let i = CORNER; i > 0; i--) out.push(-inner - round * Math.tan((i / CORNER) * (Math.PI / 4)));
        const n = Math.min(90, Math.max(1, Math.round((inner * 2) / Math.max(cell, 0.02))));
        for (let i = 0; i <= n; i++) out.push(-inner + (i / n) * inner * 2);
        for (let i = 1; i <= CORNER; i++) out.push(inner + round * Math.tan((i / CORNER) * (Math.PI / 4)));
        return out;
    };
    const size = [w, h, d];
    const lines = size.map(stops);
    const position: number[] = [];
    const normal: number[] = [];
    const index: number[] = [];
    const p = new THREE.Vector3();
    const n = new THREE.Vector3();
    for (let axis = 0; axis < 3; axis++) {
        const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
        for (const side of [-1, 1]) {
            const start = position.length / 3;
            const [us, vs] = [lines[u]!, lines[v]!];
            for (const b of vs)
                for (const a of us) {
                    p.setComponent(axis, (side * size[axis]!) / 2).setComponent(u, a).setComponent(v, b);
                    n.copy(p);
                    for (let k = 0; k < 3; k++) {
                        const inner = size[k]! / 2 - round;
                        p.setComponent(k, THREE.MathUtils.clamp(p.getComponent(k), -inner, inner));
                    }
                    n.sub(p).normalize();
                    p.addScaledVector(n, round);
                    position.push(p.x, p.y, p.z);
                    normal.push(n.x, n.y, n.z);
                }
            const row = us.length;
            for (let j = 0; j < vs.length - 1; j++)
                for (let i = 0; i < row - 1; i++) {
                    const q = start + j * row + i;
                    if (side > 0) index.push(q, q + 1, q + row, q + 1, q + row + 1, q + row);
                    else index.push(q, q + row, q + 1, q + 1, q + row, q + row + 1);
                }
        }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
    g.setIndex(index);
    return g;
};

/** Solid of revolution with soft edges, lying along +z. */
const turned = (points: [number, number][], segments = 72) => {
    const g = new THREE.LatheGeometry(points.map(([r, z]) => new THREE.Vector2(r, z)), segments);
    g.rotateX(Math.PI / 2);
    return g;
};

/** Cylinder along +z with a rounded rim. */
export const puck = (radius: number, depth: number, rim = 0.04) => {
    const pts: [number, number][] = [[0.0001, 0]];
    const face = radius - rim;
    // rings across the flat faces give the baked light points to land on
    const RINGS = 7;
    for (let i = 1; i < RINGS; i++) pts.push([(face * i) / RINGS, 0]);
    for (let i = 0; i <= 6; i++) {
        const a = -Math.PI / 2 + (i / 6) * (Math.PI / 2);
        pts.push([radius - rim + Math.cos(a) * rim, rim + Math.sin(a) * rim]);
    }
    for (let i = 0; i <= 6; i++) {
        const a = (i / 6) * (Math.PI / 2);
        pts.push([radius - rim + Math.cos(a) * rim, depth - rim + Math.sin(a) * rim]);
    }
    for (let i = RINGS - 1; i > 0; i--) pts.push([(face * i) / RINGS, depth]);
    pts.push([0.0001, depth]);
    return turned(pts);
};

/** Extrude a flat outline into a puffy, inflated solid centred on z. */
export const inflate = (shape: THREE.Shape, depth: number, bevel: number, segments = 10) => {
    const g = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelOffset: -bevel,
        bevelSegments: segments,
        curveSegments: 28,
    });
    g.translate(0, 0, -depth / 2);
    return g;
};

/* ------------------------------------------------------------------ logo */

const LOGO_W = 500;
const LOGO_H = 690;

/** Logo gradients painted flat, then projected through the 3D shape. */
const logoTexture = (part: "stem" | "leaf") => {
    const c = document.createElement("canvas");
    c.width = LOGO_W;
    c.height = LOGO_H;
    const ctx = c.getContext("2d")!;
    if (part === "stem") {
        const v = ctx.createLinearGradient(0, 18, 0, 600);
        v.addColorStop(0, "#2fa0e2");
        v.addColorStop(0.42, "#3d46a8");
        v.addColorStop(0.62, "#4660bd");
        v.addColorStop(1, "#4f9ada");
        ctx.fillStyle = v;
        ctx.fillRect(0, 0, LOGO_W, LOGO_H);
        const h = ctx.createLinearGradient(110, 0, 400, 0);
        h.addColorStop(0, "rgba(104,205,228,0)");
        h.addColorStop(1, "rgba(104,205,228,1)");
        ctx.fillStyle = h;
        ctx.fillRect(0, 440, LOGO_W, LOGO_H);
    } else {
        const h = ctx.createLinearGradient(95, 0, 490, 0);
        h.addColorStop(0, "#2f7a72");
        h.addColorStop(0.3, "#43bb35");
        h.addColorStop(0.65, "#56cc3a");
        h.addColorStop(1, "#84d468");
        ctx.fillStyle = h;
        ctx.fillRect(0, 0, LOGO_W, LOGO_H);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
};

const projectUv = (g: THREE.BufferGeometry) => {
    const p = g.getAttribute("position");
    const uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
        uv[i * 2] = p.getX(i) / LOGO_W;
        uv[i * 2 + 1] = 1 + p.getY(i) / LOGO_H;
    }
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
};

/** The Liro "L + leaf" mark, traced from logo.png (y is flipped). About 2.9 units tall. */
const buildLogo = () => {
    const stem = new THREE.Shape();
    stem.moveTo(20, -18);
    stem.lineTo(34, -18);
    stem.bezierCurveTo(82, -18, 121, -57, 121, -106);
    stem.lineTo(118, -460);
    stem.bezierCurveTo(118, -530, 155, -567, 205, -567);
    stem.lineTo(300, -567);
    stem.bezierCurveTo(385, -567, 436, -600, 436, -671);
    stem.lineTo(205, -671);
    stem.bezierCurveTo(95, -671, 20, -590, 20, -485);
    stem.closePath();

    const leaf = new THREE.Shape();
    leaf.moveTo(84, -318);
    leaf.bezierCurveTo(108, -262, 132, -168, 218, -131);
    leaf.lineTo(475, -18);
    leaf.lineTo(490, -58);
    leaf.bezierCurveTo(502, -112, 484, -164, 447, -198);
    leaf.bezierCurveTo(390, -240, 320, -267, 253, -274);
    leaf.bezierCurveTo(180, -290, 140, -288, 118, -318);
    leaf.closePath();

    const group = new THREE.Group();
    const parts: [THREE.Shape, "stem" | "leaf", number, number, number][] = [
        [stem, "stem", 44, 36, 0],
        [leaf, "leaf", 30, 26, 6],
    ];
    parts.forEach(([shape, part, depth, bevel, z]) => {
        const g = inflate(shape, depth, bevel, 14);
        projectUv(g);
        const m = mesh(g, plastic("#ffffff", { map: logoTexture(part), roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.08 }));
        m.position.z = z;
        group.add(m);
    });
    const s = 2.9 / 653;
    group.children.forEach((m) => {
        m.position.x = -255;
        m.position.y = 345;
    });
    const wrap = new THREE.Group();
    group.scale.setScalar(s);
    wrap.add(group);
    return wrap;
};

/* --------------------------------------------------------------- objects */

const buildMegaphone = () => {
    const g = new THREE.Group();
    const horn = turned([
        [0.2, 0], [0.24, 0.02], [0.27, 0.2], [0.34, 0.5], [0.47, 0.8], [0.66, 1.06], [0.71, 1.1],
        [0.72, 1.14], [0.69, 1.17], [0.64, 1.14], [0.44, 0.84], [0.3, 0.52], [0.0001, 0.42],
    ]);
    g.add(mesh(horn, plastic(BRAND.white, { side: THREE.DoubleSide })));
    const rim = mesh(new THREE.TorusGeometry(0.69, 0.06, 20, 80), plastic(BRAND.green), 0, 0, 1.13);
    g.add(rim);
    const back = mesh(puck(0.29, 0.52, 0.1), plastic(BRAND.green), 0, 0, -0.45);
    g.add(back);
    g.add(mesh(new THREE.SphereGeometry(0.17, 40, 28), plastic(BRAND.sky), 0, 0, 0.56));
    const handle = mesh(box(0.2, 0.62, 0.24, 0.1), plastic(BRAND.indigo), 0, -0.5, -0.16);
    handle.rotation.x = 0.22;
    g.add(handle);
    g.children.forEach((c) => (c.position.z -= 0.35));
    return g;
};

const heartShape = () => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.5);
    s.bezierCurveTo(-0.16, -0.36, -0.56, -0.1, -0.56, 0.2);
    s.bezierCurveTo(-0.56, 0.44, -0.38, 0.54, -0.25, 0.54);
    s.bezierCurveTo(-0.12, 0.54, -0.04, 0.46, 0, 0.36);
    s.bezierCurveTo(0.04, 0.46, 0.12, 0.54, 0.25, 0.54);
    s.bezierCurveTo(0.38, 0.54, 0.56, 0.44, 0.56, 0.2);
    s.bezierCurveTo(0.56, -0.1, 0.16, -0.36, 0, -0.5);
    return s;
};

const buildPhone = () => {
    const g = new THREE.Group();
    g.add(mesh(box(1.04, 2.04, 0.18, 0.09), plastic(BRAND.indigo)));
    g.add(mesh(box(0.92, 1.92, 0.06, 0.03), plastic(BRAND.white, { roughness: 0.25 }), 0, 0, 0.08));
    g.add(mesh(box(0.26, 0.06, 0.03, 0.015), plastic(BRAND.ink), 0, 0.85, 0.12));
    // one post: avatar, photo, caption lines
    g.add(mesh(new THREE.SphereGeometry(0.085, 32, 20), plastic(BRAND.green), -0.31, 0.63, 0.12));
    g.add(mesh(box(0.42, 0.07, 0.05, 0.025), plastic("#c3cdea"), 0.02, 0.63, 0.12));
    g.add(mesh(box(0.78, 0.74, 0.08, 0.04), plastic(BRAND.sky), 0, 0.13, 0.12));
    const sun = mesh(new THREE.SphereGeometry(0.11, 32, 20), plastic("#ffffff"), 0.2, 0.29, 0.16);
    g.add(sun);
    const hill = new THREE.Shape();
    hill.moveTo(-0.36, -0.2);
    hill.bezierCurveTo(-0.26, 0.02, -0.14, 0.12, -0.04, -0.02);
    hill.bezierCurveTo(0.06, -0.1, 0.18, 0.02, 0.36, -0.2);
    hill.closePath();
    g.add(mesh(inflate(hill, 0.03, 0.025, 6), plastic(BRAND.blue), 0, 0, 0.18));
    g.add(mesh(box(0.74, 0.07, 0.05, 0.025), plastic("#c3cdea"), -0.01, -0.44, 0.12));
    g.add(mesh(box(0.5, 0.07, 0.05, 0.025), plastic("#c3cdea"), -0.13, -0.58, 0.12));
    // like badge
    const like = new THREE.Group();
    like.add(mesh(box(0.62, 0.52, 0.2, 0.1), plastic(BRAND.green)));
    const heart = mesh(inflate(heartShape(), 0.06, 0.09), plastic("#ffffff"), 0, -0.01, 0.13);
    heart.scale.set(0.3, 0.3, 0.6);
    like.add(heart);
    like.position.set(0.52, -0.62, 0.3);
    like.rotation.z = -0.12;
    g.add(like);
    return g;
};

const buildCamera = () => {
    const g = new THREE.Group();
    g.add(mesh(box(1.74, 1.08, 0.62, 0.2), plastic(BRAND.white)));
    g.add(mesh(box(1.76, 0.46, 0.64, 0.12), plastic(BRAND.blue), 0, -0.08, 0));
    g.add(mesh(box(0.66, 0.34, 0.48, 0.12), plastic(BRAND.white), 0, 0.6, 0));
    const shutter = mesh(puck(0.13, 0.14, 0.04), plastic(BRAND.green), 0.58, 0.52, 0);
    shutter.rotation.x = -Math.PI / 2;
    g.add(shutter);
    g.add(mesh(box(0.26, 0.15, 0.06, 0.03), plastic("#fff6d6"), -0.58, 0.33, 0.31));
    g.add(mesh(puck(0.5, 0.26, 0.05), plastic(BRAND.white), 0, -0.04, 0.26));
    g.add(mesh(puck(0.43, 0.3, 0.06), plastic(BRAND.indigo), 0, -0.04, 0.42));
    g.add(mesh(new THREE.TorusGeometry(0.33, 0.035, 18, 64), plastic(BRAND.sky), 0, -0.04, 0.72));
    const glass = mesh(
        new THREE.SphereGeometry(0.31, 48, 32),
        new THREE.MeshPhysicalMaterial({ color: "#141a48", roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0, iridescence: 0.7, iridescenceIOR: 1.6 }),
        0, -0.04, 0.68
    );
    glass.scale.z = 0.42;
    g.add(glass);
    return g;
};

export const cursorShape = () => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(0.04, -0.94);
    s.lineTo(0.28, -0.72);
    s.lineTo(0.46, -1.1);
    s.lineTo(0.68, -1.0);
    s.lineTo(0.5, -0.63);
    s.lineTo(0.82, -0.6);
    s.closePath();
    return s;
};

const buildBrowser = () => {
    const g = new THREE.Group();
    g.add(mesh(box(2.1, 1.5, 0.18, 0.09), plastic(BRAND.white)));
    g.add(mesh(box(2.12, 0.34, 0.2, 0.09), plastic(BRAND.indigo), 0, 0.59, 0.01));
    [BRAND.green, BRAND.sky, "#ffffff"].forEach((c, i) =>
        g.add(mesh(new THREE.SphereGeometry(0.06, 24, 16), plastic(c), -0.88 + i * 0.18, 0.59, 0.12))
    );
    g.add(mesh(box(0.9, 0.78, 0.1, 0.05), plastic(BRAND.sky), -0.46, -0.11, 0.1));
    g.add(mesh(new THREE.SphereGeometry(0.2, 36, 24), plastic(BRAND.green), -0.46, -0.08, 0.18));
    g.add(mesh(box(0.74, 0.12, 0.07, 0.035), plastic(BRAND.ink), 0.5, 0.2, 0.1));
    g.add(mesh(box(0.74, 0.08, 0.06, 0.03), plastic("#c3cdea"), 0.5, 0.01, 0.1));
    g.add(mesh(box(0.54, 0.08, 0.06, 0.03), plastic("#c3cdea"), 0.4, -0.14, 0.1));
    g.add(mesh(box(0.5, 0.2, 0.1, 0.05), plastic(BRAND.green), 0.38, -0.4, 0.11));
    const cursor = mesh(inflate(cursorShape(), 0.1, 0.05, 8), plastic(BRAND.blue), 0.62, -0.32, 0.42);
    cursor.scale.setScalar(0.78);
    g.add(cursor);
    return g;
};

const buildChart = () => {
    const g = new THREE.Group();
    g.add(mesh(box(1.9, 0.2, 0.8, 0.1), plastic(BRAND.white), 0, -0.8, 0));
    [
        [0.5, BRAND.sky],
        [0.82, BRAND.blue],
        [1.2, BRAND.indigo],
    ].forEach(([h, c], i) =>
        g.add(mesh(box(0.38, h as number, 0.38, 0.1), plastic(c as string), -0.56 + i * 0.56, -0.7 + (h as number) / 2, 0))
    );
    const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.8, 0.08, 0.05),
        new THREE.Vector3(-0.3, 0.34, 0.05),
        new THREE.Vector3(0.1, 0.42, 0.05),
        new THREE.Vector3(0.62, 0.98, 0.05),
    ]);
    const green = plastic(BRAND.green);
    g.add(mesh(new THREE.TubeGeometry(curve, 60, 0.07, 18), green));
    g.add(mesh(new THREE.SphereGeometry(0.07, 20, 14), green, -0.8, 0.08, 0.05));
    const tip = mesh(new THREE.ConeGeometry(0.19, 0.32, 40), green, 0.7, 1.08, 0.05);
    tip.rotation.z = -0.7;
    g.add(tip);
    return g;
};

/** Pencil plus a fan of colour swatches. */
const buildBrandKit = () => {
    const g = new THREE.Group();
    [BRAND.sky, BRAND.blue, BRAND.indigo].forEach((c, i) => {
        const pivot = new THREE.Group();
        pivot.position.set(-0.35, -0.85, i * 0.13 - 0.2);
        pivot.rotation.z = 0.42 - i * 0.42;
        pivot.add(mesh(box(0.66, 1.9, 0.1, 0.05), plastic(BRAND.white), 0, 0.72, 0));
        pivot.add(mesh(box(0.54, 1.2, 0.06, 0.03), plastic(c), 0, 0.96, 0.05));
        g.add(pivot);
    });
    const pencil = new THREE.Group();
    pencil.add(mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.3, 40), plastic(BRAND.green)));
    pencil.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.12, 40), plastic("#dfe6fa", { metalness: 0.5 }), 0, 0.7, 0));
    pencil.add(mesh(new THREE.SphereGeometry(0.16, 36, 24), plastic(BRAND.sky), 0, 0.78, 0));
    const wood = mesh(new THREE.ConeGeometry(0.16, 0.38, 40), plastic("#ffe3bd", { clearcoat: 0.2 }), 0, -0.84, 0);
    wood.rotation.x = Math.PI;
    pencil.add(wood);
    const lead = mesh(new THREE.ConeGeometry(0.064, 0.15, 28), plastic(BRAND.ink), 0, -0.965, 0);
    lead.rotation.x = Math.PI;
    pencil.add(lead);
    pencil.position.set(0.52, -0.15, 0.46);
    pencil.rotation.z = -0.5;
    g.add(pencil);
    return g;
};

/** The service tiles in public/assets/img/services-3d are renders of these same models. */
const BUILDERS: Record<ModelName, () => THREE.Group> = {
    logo: buildLogo,
    megaphone: buildMegaphone,
    phone: buildPhone,
    camera: buildCamera,
    browser: buildBrowser,
    chart: buildChart,
    brandkit: buildBrandKit,
};

export const buildModel = (name: ModelName) => BUILDERS[name]();
