import * as THREE from "three";
import { cloth, matte, rod, turned } from "../hero-banner/studio/furniture";
import { BRAND, box, mesh, plastic, puck } from "../hero-banner/studio/models";
import { finish } from "../hero-banner/studio/surface";
import {
    barReport, BUILD_BAR, BUILD_DONE, cityMap, CODE_LINES, compassFace, editor, EDITOR, PAGE, PAGE_PARTS, type Rect, rocketSkin, shareReport, smokePuff, swatch, webPage, wireframe,
} from "./processPrints";

/** One step of the process: what stands on its platform, and how it comes to life. */
export type Stage = {
    root: THREE.Group;
    /** `t` is seconds since the step began (negative before it), `rest` goes 0 to 1 as the story starts over. */
    update: (t: number, rest: number) => void;
};

const { clamp, lerp } = THREE.MathUtils;
const TINY = 0.0001;
export const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a), 0, 1);
export const smooth = (t: number, a: number, b: number) => THREE.MathUtils.smootherstep(t, a, b);
/** Arrive with a little overshoot between a and b. */
export const pop = (t: number, a: number, b: number) => {
    const p = span(t, a, b) - 1;
    return 1 + 2.4 * p ** 3 + 1.4 * p ** 2;
};
const size = (v: number) => Math.max(TINY, v);

const steel = (color = "#c9ccd2", roughness = 0.26) => finish(new THREE.MeshStandardMaterial({ color, roughness, metalness: 1, envMapIntensity: 2.3 }), "brushed");
const chrome = () => new THREE.MeshStandardMaterial({ color: "#eceef1", roughness: 0.13, metalness: 1, envMapIntensity: 2 });
const aluminium = (color = "#c4c7cd") => finish(new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.92, envMapIntensity: 1.6 }), "powder", { relief: 0.05 });
const paper = (map?: THREE.Texture) => finish(new THREE.MeshStandardMaterial({ color: "#fbfaf6", map: map ?? null, roughness: 0.88 }), "plaster", { scale: 2.4, relief: 0.05, tint: 0.3 });
const acrylic = (color: string) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.07, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: 0.86, emissive: color, emissiveIntensity: 0.1 });
const glass = (opacity: number) => new THREE.MeshPhysicalMaterial({ color: "#f2faff", roughness: 0.02, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity, depthWrite: false });
/** A lit display behind glass: the picture shines, the room is mirrored in front of it. */
const display = (map: THREE.Texture, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color: "#000000", emissive: "#ffffff", emissiveMap: map, emissiveIntensity: 0.88, roughness: 0.16, envMapIntensity: 0.7, ...extra });

const unlit = <T extends THREE.Object3D>(o: T) => {
    o.castShadow = false;
    return o;
};
const sheet = (w: number, h: number, material: THREE.Material, x = 0, y = 0, z = 0) => unlit(mesh(new THREE.PlaneGeometry(w, h), material, x, y, z));

/** Part of a picture, laid exactly over the same part of the whole. `wipe` uncovers it from the left. */
const cutout = (whole: { w: number; h: number }, [x, y, w, h]: Rect, material: THREE.Material, scale: number) => {
    const m = sheet(w * scale, h * scale, material, (x + w / 2 - whole.w / 2) * scale, (whole.h / 2 - y - h / 2) * scale);
    const uv = m.geometry.attributes.uv as THREE.BufferAttribute;
    const at = m.geometry.attributes.position as THREE.BufferAttribute;
    const wipe = (s: number) => {
        m.visible = s > 0.002;
        [1, 3].forEach((k) => at.setX(k, (s - 0.5) * w * scale));
        for (let k = 0; k < 4; k++) uv.setXY(k, (x + (k % 2 ? w * s : 0)) / whole.w, 1 - (y + (k < 2 ? 0 : h)) / whole.h);
        at.needsUpdate = uv.needsUpdate = true;
    };
    wipe(1);
    return { m, wipe };
};

/** Soft darkness where an object touches what it stands on. */
export type Contact = (w: number, d: number, x: number, z: number, strength?: number) => THREE.Mesh;
export const contacts = (spot: THREE.Texture): Contact => (w, d, x, z, strength = 0.5) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: spot, color: "#080a12", transparent: true, opacity: strength, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.003, z);
    return m;
};

/** 1. Discovery and research: the magnifier reads the reports, and the numbers rise under it. */
export const research = (contact: Contact): Stage => {
    const root = new THREE.Group();
    const metal = steel();
    const board = (w: number, h: number, map: THREE.Texture, x: number, z: number, turn: number) => {
        const g = new THREE.Group();
        g.position.set(x, 0, z);
        g.rotation.set(-0.1, turn, 0);
        g.add(mesh(box(w, h, 0.028, 0.004), paper(), 0, h / 2 + 0.03, 0), sheet(w - 0.004, h - 0.004, paper(map), 0, h / 2 + 0.03, 0.0146));
        // brushed steel foot that holds the board
        g.add(mesh(box(w * 0.5, 0.055, 0.1, 0.008), metal, 0, 0.026, 0));
        root.add(g, contact(w * 1.35, 0.5, x, z + 0.02));
        return g;
    };
    const left = board(0.92, 1.0, barReport(), -0.32, -0.06, 0.1);
    const right = board(0.8, 1.16, shareReport(), 0.42, -0.44, -0.12);

    const bars = [0.24, 0.4, 0.32, 0.57].map((h, i) => {
        const m = mesh(box(0.105, h, 0.07, 0.008), acrylic([BRAND.sky, BRAND.blue, BRAND.indigo, BRAND.green][i]!), -0.278 + i * 0.187, 0, 0.052);
        left.add(m);
        return { m, h };
    });

    const donut = new THREE.Group();
    donut.position.set(0, 0.72, 0.018);
    ([[0, 2.46, BRAND.blue], [2.52, 1.5, BRAND.sky], [4.08, 2.14, BRAND.green]] as const).forEach(([from, arc, color]) => {
        const s = new THREE.Shape();
        s.absarc(0, 0, 0.25, from, from + arc, false);
        s.absarc(0, 0, 0.14, from + arc, from, true);
        s.closePath();
        donut.add(mesh(new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 3, curveSegments: 48 }), acrylic(color)));
    });
    right.add(donut);

    // the magnifier: steel rim, ground glass, dark wooden handle
    const lens = new THREE.Group();
    lens.add(mesh(turned([[0.268, -0.026], [0.292, -0.028], [0.303, -0.02], [0.305, 0.02], [0.292, 0.028], [0.268, 0.026], [0.268, -0.026]], 96).rotateX(Math.PI / 2), chrome()));
    const pane = unlit(mesh(new THREE.SphereGeometry(0.27, 48, 32), glass(0.13)));
    pane.scale.z = 0.09;
    lens.add(pane);
    const handle = new THREE.Group();
    handle.rotation.z = 0.72;
    handle.add(mesh(turned([[0, -0.44], [0.028, -0.44], [0.034, -0.425], [0.03, -0.33], [0.022, -0.3], [0, -0.3]], 40), chrome()));
    const grip = finish(new THREE.MeshPhysicalMaterial({ color: "#6b3d22", roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.15 }), "wood", { scale: 2.4, axis: 1, vary: false });
    handle.add(mesh(turned([[0, -0.86], [0.03, -0.855], [0.047, -0.83], [0.05, -0.76], [0.038, -0.62], [0.042, -0.5], [0.036, -0.435], [0, -0.43]], 48), grip));
    lens.add(handle);
    root.add(lens);

    return {
        root,
        update: (t, rest) => {
            const live = 1 - rest;
            bars.forEach(({ m, h }, i) => {
                const s = lerp(0.3, 1, pop(t, 0.7 + i * 0.3, 1.3 + i * 0.3) * live);
                m.scale.y = s;
                m.position.y = 0.181 + (h * s) / 2;
            });
            donut.rotation.z = smooth(t, 1.7, 3.1) * live * Math.PI * 2;
            // along the bars, up to the ring, and back to its place
            const across = smooth(t, 0.5, 1.8);
            const up = smooth(t, 1.8, 2.4);
            const home = smooth(t, 2.8, 3.5);
            const busy = smooth(t, 0, 0.5) * (1 - home);
            lens.position.set(lerp(0.24, lerp(lerp(-0.58, -0.04, across), 0.44, up), busy), lerp(0.8, lerp(0.76, 0.92, up), busy), 0.4 + Math.sin(t * 1.6) * 0.012);
            lens.rotation.set(-0.08, Math.sin(t * 1.3) * 0.08, 0.05 * Math.sin(t * 2));
        },
    };
};

/** 2. Problem and roadmap: the route draws itself, a pin lands at every stop, the flag goes up at the goal. */
export const roadmap = (contact: Contact): Stage => {
    const root = new THREE.Group();
    root.add(contact(1.7, 1.25, 0, 0, 0.55));
    const chart = new THREE.Group();
    chart.position.set(0, 0.3, 0);
    chart.rotation.x = -1.02;
    root.add(chart);
    const art = cityMap();
    const W = 0.4;
    const H = 1.08;
    const FOLD = 0.24;
    for (let i = 0; i < 4; i++) {
        const panel = new THREE.Group();
        const g = new THREE.PlaneGeometry(W, H);
        const uv = g.attributes.uv!;
        for (let k = 0; k < uv.count; k++) uv.setX(k, (i + uv.getX(k)) / 4);
        const printed = paper(art);
        const face = mesh(g, printed, 0, 0, 0.0062);
        face.castShadow = false;
        panel.add(mesh(box(W, H, 0.01, 0.003), paper()), face);
        panel.position.x = (i - 1.5) * W * Math.cos(FOLD);
        panel.rotation.y = i % 2 ? FOLD : -FOLD;
        chart.add(panel);
    }

    const stops = [[-0.58, -0.28], [-0.14, 0.16], [0.24, -0.16], [0.6, 0.26]] as const;
    const curve = new THREE.CatmullRomCurve3(stops.map(([x, y]) => new THREE.Vector3(x, y, 0.052)));
    const DASHES = 26;
    const ink = matte("#b3261e", 0.7);
    const dashes = Array.from({ length: DASHES }, (_, i) => {
        const u = (i + 0.5) / DASHES;
        const m = mesh(new THREE.CapsuleGeometry(0.014, 0.024, 4, 10), ink);
        m.position.copy(curve.getPointAt(u));
        const dir = curve.getTangentAt(u);
        m.rotation.z = Math.atan2(dir.y, dir.x) - Math.PI / 2;
        m.scale.z = 0.35;
        chart.add(m);
        return { m, u };
    });

    // enamelled heads on steel needles
    const profile = [[0, 0.1], [0.02, 0.115], [0.09, 0.235], [0.122, 0.32], [0.118, 0.39], [0.075, 0.45], [0, 0.468]].map(([x, y]) => new THREE.Vector2(x, y));
    const body = new THREE.LatheGeometry(new THREE.SplineCurve(profile).getPoints(48).map((p) => p.setX(Math.max(0, p.x))), 56);
    const needle = chrome();
    const enamel = (color: string) => plastic(color, { roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 });
    const pins = stops.slice(0, 3).map(([x, y], i) => {
        const g = new THREE.Group();
        g.add(mesh(body, enamel([BRAND.blue, BRAND.green, BRAND.indigo][i]!)), mesh(new THREE.CylinderGeometry(0.011, 0.002, 0.14, 16), needle, 0, 0.07, 0));
        g.add(mesh(puck(0.052, 0.02, 0.006), matte("#f7f6f2", 0.4), 0, 0.345, 0.11));
        // stand upright, although the chart leans back
        g.position.set(x, y, 0.06);
        g.rotation.x = 1.02;
        chart.add(g);
        return g;
    });

    const flag = new THREE.Group();
    flag.position.set(stops[3][0], stops[3][1], 0.05);
    flag.rotation.x = 1.02;
    flag.add(mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.72, 20), needle, 0, 0.36, 0), mesh(new THREE.SphereGeometry(0.02, 24, 16), needle, 0, 0.73, 0));
    const weave = new THREE.PlaneGeometry(0.36, 0.23, 28, 8);
    weave.translate(0.18, 0, 0);
    const still = (weave.attributes.position as THREE.BufferAttribute).clone();
    const fabric = cloth(BRAND.green, 9);
    fabric.side = THREE.DoubleSide;
    const banner = mesh(weave, fabric, 0.015, 0.58, 0);
    flag.add(banner);
    chart.add(flag);

    // a brass pocket compass beside the map
    const brass = steel("#c9a154", 0.24);
    const compass = new THREE.Group();
    compass.position.set(0.56, 0, 0.56);
    compass.add(mesh(turned([[0, 0], [0.13, 0], [0.142, 0.012], [0.142, 0.05], [0.134, 0.06], [0.124, 0.06], [0.122, 0.04], [0, 0.04]], 72), brass));
    const dial = sheet(0.238, 0.238, paper(compassFace()), 0, 0.0412, 0);
    dial.geometry.dispose();
    dial.geometry = new THREE.CircleGeometry(0.121, 56);
    dial.rotation.set(-Math.PI / 2, 0, 0.3);
    const pointer = new THREE.Group();
    pointer.position.y = 0.05;
    [["#b3261e", 1], ["#e9eaee", -1]].forEach(([color, s]) => {
        const half = mesh(new THREE.ConeGeometry(0.014, 0.085, 4), new THREE.MeshStandardMaterial({ color: color as string, roughness: 0.3, metalness: 0.4 }));
        half.scale.z = 0.25;
        half.rotation.x = (-Math.PI / 2) * (s as number);
        half.position.z = -0.0425 * (s as number);
        pointer.add(half);
    });
    pointer.add(mesh(new THREE.SphereGeometry(0.011, 16, 12), brass));
    const cover = unlit(mesh(new THREE.CircleGeometry(0.123, 56), glass(0.12), 0, 0.0595, 0));
    cover.rotation.x = -Math.PI / 2;
    compass.add(dial, pointer, cover, mesh(new THREE.TorusGeometry(0.028, 0.007, 12, 32), brass, 0.166, 0.03, 0).rotateX(Math.PI / 2));
    root.add(compass, contact(0.42, 0.42, 0.56, 0.56, 0.6));

    return {
        root,
        update: (t, rest) => {
            const live = 1 - rest;
            const drawn = smooth(t, 0.3, 2.3);
            dashes.forEach(({ m, u }) => {
                const s = size(span(drawn, u, u + 0.05) * live);
                m.scale.set(s, s, s * 0.35);
            });
            pins.forEach((p, i) => {
                const at = 0.3 + i * 0.72;
                const fall = span(t, at, at + 0.4);
                p.scale.setScalar(size(Math.min(1, fall * 3) * live));
                p.position.z = 0.06 + (1 - fall * fall) * 0.7;
                const hit = span(t, at + 0.4, at + 0.75);
                p.scale.y *= 1 - Math.sin(hit * Math.PI) * 0.22;
            });
            pointer.rotation.y = 0.3 + Math.sin(t * 3.1) * 0.5 * Math.exp(-span(t, 0, 4) * 3) + Math.sin(t * 1.7) * 0.03;
            flag.scale.setScalar(size(pop(t, 2.2, 2.7) * live));
            banner.position.y = lerp(0.2, 0.58, smooth(t, 2.4, 3.1));
            const pos = weave.attributes.position as THREE.BufferAttribute;
            for (let k = 0; k < pos.count; k++) pos.setZ(k, Math.sin(still.getX(k) * 13 - t * 5) * 0.034 * (still.getX(k) / 0.36));
            pos.needsUpdate = true;
            weave.computeVertexNormals();
        },
    };
};

/** 3. Design and wireframing: the wireframe on the tablet turns into the real page as the pen passes. */
export const design = (contact: Contact): Stage => {
    const root = new THREE.Group();
    const tablet = new THREE.Group();
    tablet.position.set(-0.1, 0.528, -0.22);
    tablet.rotation.set(-0.26, 0.06, 0);
    root.add(tablet, contact(1.75, 0.7, -0.1, -0.02, 0.6), contact(1.2, 0.4, -0.1, -0.52, 0.4));
    const S = 0.001;
    const metal = aluminium("#b9bdc6");
    const black = new THREE.MeshPhysicalMaterial({ color: "#06070a", roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03 });
    tablet.add(mesh(box(1.44, 1.08, 0.045, 0.02), metal), mesh(box(1.415, 1.055, 0.006, 0.003), black, 0, 0, 0.0215));
    tablet.add(mesh(box(0.1, 0.012, 0.014, 0.004), metal, 0.5, 0.543, 0));
    const prop = mesh(box(0.7, 0.8, 0.018, 0.006), finish(new THREE.MeshStandardMaterial({ color: "#2a2d36", roughness: 0.7 }), "leather"), 0, -0.13, -0.25);
    prop.rotation.x = 0.5;
    tablet.add(prop);

    const FIRST = 0.55;
    const EACH = 0.26;
    const screen = new THREE.Group();
    screen.position.z = 0.0252;
    tablet.add(screen);
    screen.add(sheet(PAGE.w * S, PAGE.h * S, display(wireframe())));
    const page = webPage();
    const parts = PAGE_PARTS.map((r, i) => {
        const p = cutout(PAGE, r, display(page, { transparent: true }), S);
        p.m.position.z = 0.001 + i * 0.0002;
        p.m.renderOrder = 1;
        screen.add(p.m);
        return p.m;
    });

    // printed colour cards, fanned out on one steel rivet
    const fan = new THREE.Group();
    fan.position.set(0.5, 0.02, 0.66);
    fan.rotation.set(-Math.PI / 2, 0, -0.12);
    const cards = ([["#3f5493", "Liro Indigo", "18-3945"], ["#3a97dc", "Signal Blue", "16-4132"], ["#74cde4", "Open Sky", "14-4522"], ["#58c83f", "Fresh Leaf", "15-6340"]] as const).map(([color, name, code], i) => {
        const g = new THREE.Group();
        g.position.z = i * 0.007;
        g.add(mesh(box(0.2, 0.36, 0.005, 0.0015), paper(), 0, 0.15, 0), sheet(0.198, 0.358, paper(swatch(color, name, code)), 0, 0.15, 0.0031));
        fan.add(g);
        return g;
    });
    fan.add(mesh(puck(0.014, 0.034, 0.004), chrome(), 0, 0, -0.002));
    root.add(fan, contact(0.75, 0.6, 0.5, 0.5, 0.4));

    // white pen with a fine tip; its point is the group's origin
    const pen = new THREE.Group();
    pen.add(mesh(turned([[0, 0], [0.004, 0.003], [0.014, 0.05], [0.021, 0.085], [0.0212, 0.087]], 40), matte("#e9e9e6", 0.5)));
    pen.add(mesh(turned([[0.0212, 0.087], [0.0245, 0.1], [0.0245, 0.74], [0.021, 0.757], [0, 0.762]], 48), finish(new THREE.MeshStandardMaterial({ color: "#f3f3f0", roughness: 0.38 }), "smudge")));
    pen.add(mesh(turned([[0.0248, 0.64], [0.0252, 0.642], [0.0252, 0.656], [0.0248, 0.658]], 48), chrome()));
    tablet.add(pen);

    const home = new THREE.Vector3(0.5, -0.3, 0.26);
    const goal = new THREE.Vector3();
    const middle = ([x, y, w, h]: Rect) => [(x + w * 0.6 - PAGE.w / 2) * S, (PAGE.h / 2 - y - h * 0.55) * S] as const;
    const stops = PAGE_PARTS.map(middle);
    return {
        root,
        update: (t, rest) => {
            const live = 1 - rest;
            parts.forEach((m, i) => {
                const s = smooth(t, FIRST + i * EACH, FIRST + 0.42 + i * EACH) * live;
                m.visible = s > 0.01;
                m.material.opacity = s;
                m.scale.setScalar(0.94 + 0.06 * s);
            });
            const open = lerp(0.12, 1, smooth(t, 0.2, 1.3) * live);
            cards.forEach((c, i) => (c.rotation.z = lerp(0.03 - i * 0.02, 0.62 - i * 0.36, open)));
            const at = clamp((t - FIRST) / EACH, 0, stops.length - 1);
            const i = Math.min(stops.length - 2, Math.floor(at));
            const [a, b] = [stops[i]!, stops[i + 1]!];
            const u = smooth(at - i, 0.2, 1);
            const end = FIRST + stops.length * EACH;
            goal.set(lerp(a[0], b[0], u) + Math.sin(t * 19) * 0.012, lerp(a[1], b[1], u) + Math.cos(t * 15) * 0.008, 0.03 + Math.sin(u * Math.PI) * 0.035);
            const busy = smooth(t, 0, FIRST) * (1 - smooth(t, end, end + 0.6));
            pen.position.copy(home).lerp(goal, busy);
            pen.rotation.set(0.75, 0, lerp(-0.45, -0.62, busy) + Math.sin(t * 1.4) * 0.02);
        },
    };
};

const rocketModel = () => {
    const g = new THREE.Group();
    const line = new THREE.SplineCurve([[0.105, 0], [0.148, 0.12], [0.158, 0.3], [0.128, 0.52], [0.062, 0.7], [0, 0.8]].map(([x, y]) => new THREE.Vector2(x, y)));
    const points = line.getPoints(90).map((p) => p.setX(Math.max(0, p.x)));
    const skin = finish(new THREE.MeshPhysicalMaterial({ map: rocketSkin(), roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.12 }), "smudge");
    const hull = new THREE.LatheGeometry(points, 72);
    // the paint runs evenly up the hull
    const uv = hull.attributes.uv as THREE.BufferAttribute;
    for (let k = 0; k < uv.count; k++) uv.setY(k, hull.attributes.position!.getY(k) / 0.8);
    g.add(mesh(hull, skin));
    const shiny = chrome();
    g.add(mesh(new THREE.TorusGeometry(0.06, 0.012, 20, 56), shiny, 0, 0.37, 0.149).rotateX(-0.08));
    const eye = mesh(new THREE.SphereGeometry(0.058, 36, 24), new THREE.MeshPhysicalMaterial({ color: "#0b1734", roughness: 0.04, clearcoat: 1 }), 0, 0.37, 0.142);
    eye.scale.z = 0.4;
    g.add(eye);
    const fin = new THREE.Shape();
    fin.moveTo(0.12, 0.27);
    fin.quadraticCurveTo(0.27, 0.17, 0.28, -0.07);
    fin.quadraticCurveTo(0.2, 0.02, 0.105, 0.03);
    fin.closePath();
    const finShape = new THREE.ExtrudeGeometry(fin, { depth: 0.008, bevelEnabled: true, bevelSize: 0.007, bevelThickness: 0.007, bevelSegments: 5, curveSegments: 24 });
    finShape.translate(0, 0, -0.004);
    const paint = plastic("#2f6fb8", { roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.12 });
    for (let i = 0; i < 4; i++) {
        const m = mesh(finShape, paint);
        m.rotation.y = (i / 4) * Math.PI * 2 + Math.PI / 4;
        g.add(m);
    }
    const nozzle = steel("#6f6a68", 0.36);
    nozzle.side = THREE.DoubleSide;
    g.add(mesh(turned([[0.05, 0.02], [0.055, -0.01], [0.075, -0.045], [0.092, -0.066], [0.096, -0.066]], 56), nozzle));
    return g;
};

/** Seconds into step 4: engines on, take-off, touch-down. */
export const LAUNCH = { fire: 2.7, go: 3.3, land: 7.3 };

/** 4. Development and launch: the code is written, the build turns green, and the rocket flies its lap of honour. */
export const launch = (contact: Contact, glow: THREE.Texture, smokeTint: THREE.Color): Stage => {
    const root = new THREE.Group();
    const laptop = new THREE.Group();
    laptop.position.set(-0.16, 0, -0.1);
    laptop.rotation.y = 0.06;
    root.add(laptop, contact(1.65, 1.15, -0.16, 0.02, 0.65));
    const metal = aluminium();
    const dark = new THREE.MeshStandardMaterial({ color: "#14161b", roughness: 0.62 });
    laptop.add(mesh(box(1.26, 0.036, 0.84, 0.014), metal, 0, 0.026, 0.1));
    laptop.add(mesh(box(1.1, 0.002, 0.385, 0.001), dark, 0, 0.0442, 0.005));
    // the keyboard, key by key; the last row has a space bar
    const rows = [14, 14, 13, 12, 9];
    const caps: [number, number, number][] = [];
    rows.forEach((n, r) => {
        const widths = Array.from({ length: n }, (_, k) => (r === 4 ? (k === 4 ? 5.4 : 1.05) : k === n - 1 || (k === 0 && r > 1) ? 1 + r * 0.32 : 1));
        const unit = 1.075 / widths.reduce((a, b) => a + b, 0);
        let x = -0.5375;
        widths.forEach((w) => {
            caps.push([x + (w * unit) / 2, r, w * unit]);
            x += w * unit;
        });
    });
    const keys = new THREE.InstancedMesh(box(1, 0.012, 0.062, 0.003, 1), new THREE.MeshStandardMaterial({ color: "#1d2026", roughness: 0.55 }), caps.length);
    const o = new THREE.Object3D();
    const press = (t: number, busy: number) => {
        caps.forEach(([x, r, w], k) => {
            const down = busy * Math.max(0, Math.sin(t * 13 + k * 2.4) - 0.93) * 14;
            o.position.set(x, 0.0495 - Math.min(1, down) * 0.005, -0.15 + r * 0.0765);
            o.scale.set(w - 0.012, 1, 1);
            o.updateMatrix();
            keys.setMatrixAt(k, o.matrix);
        });
        keys.instanceMatrix.needsUpdate = true;
    };
    press(0, 0);
    keys.receiveShadow = true;
    laptop.add(keys, mesh(box(0.44, 0.0016, 0.25, 0.0006), aluminium("#b4b8bf"), 0, 0.0446, 0.355));
    const lid = new THREE.Group();
    lid.position.set(0, 0.045, -0.31);
    lid.rotation.x = -0.24;
    lid.add(mesh(box(1.26, 0.82, 0.02, 0.009), metal, 0, 0.42, 0));
    lid.add(mesh(box(1.235, 0.795, 0.004, 0.0015), new THREE.MeshPhysicalMaterial({ color: "#06070a", roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03 }), 0, 0.422, 0.0092));
    lid.add(rod([-0.46, 0.004, 0], [0.46, 0.004, 0], 0.013, dark));
    laptop.add(lid);

    const S = 0.00103;
    const screen = new THREE.Group();
    screen.position.set(0, 0.426, 0.0118);
    lid.add(screen);
    screen.add(sheet(EDITOR.w * S, EDITOR.h * S, display(editor(false))));
    const shown = display(editor(true));
    const over = (r: Rect) => {
        const c = cutout(EDITOR, r, shown, S);
        c.m.position.z = 0.001;
        screen.add(c.m);
        return c;
    };
    const code = CODE_LINES.map(over);
    const bar = over(BUILD_BAR);
    const done = over(BUILD_DONE);

    const PAD = new THREE.Vector3(0.62, 0, 0.5);
    root.add(mesh(turned([[0, 0], [0.25, 0], [0.255, 0.006], [0.255, 0.034], [0.245, 0.042], [0.2, 0.042], [0.195, 0.036], [0, 0.036]], 72), steel("#8d929c", 0.34), PAD.x, 0, PAD.z), contact(0.78, 0.78, PAD.x, PAD.z, 0.7));
    const rocket = rocketModel();
    root.add(rocket);
    const flame = new THREE.Group();
    const burnTime = { value: 0 };
    const fireBall = new THREE.Mesh(
        new THREE.ConeGeometry(0.1, 0.52, 40, 24, true).rotateX(Math.PI).translate(0, -0.26, 0),
        new THREE.ShaderMaterial({
            transparent: true,
            depthWrite: false,
            uniforms: { time: burnTime },
            vertexShader: `
                uniform float time;
                varying float along; varying float facing;
                void main() {
                    along = -position.y / 0.52;
                    vec3 p = position;
                    p.xz *= 1.0 + 0.5 * sin(along * 3.14159);
                    p.xz += along * along * 0.03 * vec2(sin(time * 31.0 + along * 9.0), cos(time * 27.0 + along * 7.0));
                    vec4 at = modelViewMatrix * vec4(p, 1.0);
                    facing = abs(dot(normalize(normalMatrix * normal), normalize(-at.xyz)));
                    gl_Position = projectionMatrix * at;
                }`,
            fragmentShader: `
                uniform float time;
                varying float along; varying float facing;
                void main() {
                    float core = pow(facing, 1.6);
                    float heat = core * (1.0 - along * 0.85) + 0.06 * sin(time * 53.0 + along * 26.0);
                    vec3 c = mix(vec3(0.95, 0.28, 0.05), vec3(1.0, 0.66, 0.18), smoothstep(0.1, 0.45, heat));
                    c = mix(c, vec3(1.0, 0.97, 0.85), smoothstep(0.45, 0.85, heat));
                    gl_FragColor = vec4(c, clamp(core * 1.35, 0.0, 1.0) * pow(1.0 - along, 0.8));
                }`,
        })
    );
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: "#ffb648", transparent: true, depthWrite: false, opacity: 0.7 }));
    halo.scale.setScalar(0.62);
    halo.position.y = -0.1;
    flame.add(halo, fireBall);
    flame.position.y = -0.05;
    rocket.add(flame);

    // up from the pad, over the lower steps, round, and back down
    const rest0 = new THREE.Vector3(PAD.x, 0.11, PAD.z);
    const path = new THREE.CatmullRomCurve3(
        ([[0, 0, 0], [0, 0.5, 0], [-0.45, 1.0, 0], [-1.5, 1.4, 0], [-2.9, 1.6, 0.05], [-4.1, 1.5, 0.1], [-4.75, 1.15, 0.3], [-4.1, 0.85, 0.6], [-2.9, 0.95, 0.7], [-1.5, 1.15, 0.5], [-0.4, 1.1, 0.1], [0, 0.6, 0], [0, 0, 0]] as [number, number, number][]).map(([x, y, z]) => new THREE.Vector3(x, y, z).add(rest0)),
        false,
        "centripetal"
    );
    const UP = new THREE.Vector3(0, 1, 0);
    const heading = new THREE.Vector3();
    const turn = new THREE.Quaternion();
    const { fire, go, land } = LAUNCH;
    const along = (t: number) => {
        const p = span(t, go, land);
        return THREE.MathUtils.smoothstep(p, 0, 1) * 0.75 + p * 0.25;
    };

    const clouds = [1, 2, 3].map(smokePuff);
    const GROUND = 22;
    const TRAIL = 64;
    const puffs = Array.from({ length: GROUND + TRAIL }, (_, i) => {
        const material = new THREE.SpriteMaterial({ map: clouds[i % 3]!, transparent: true, depthWrite: false });
        const m = new THREE.Sprite(material);
        root.add(m);
        // the first ones roll out over the platform, the others mark the way
        const ground = i < GROUND;
        const born = ground ? fire + (i / GROUND) * 0.9 : go + 0.25 + ((i - GROUND) / TRAIL) * (land - go - 0.6);
        const from = ground ? rest0.clone().setY(0.06) : path.getPointAt(along(born));
        return { m, ground, born, from, angle: i * 2.4 };
    });

    return {
        root,
        update: (t, rest) => {
            const live = 1 - rest;
            code.forEach((c, i) => c.wipe(span(t, 0.1 + i * 0.2, 0.32 + i * 0.2) * live));
            bar.wipe(smooth(t, 1.2, 1.95) * live);
            done.wipe(t > 1.95 && rest < 0.3 ? 1 : 0);
            press(t, smooth(t, 0, 0.2) * (1 - smooth(t, 1.4, 1.6)));

            const p = along(t);
            path.getPointAt(p, rocket.position);
            const shake = smooth(t, fire, go) * (1 - smooth(t, go, go + 0.3));
            rocket.position.x += Math.sin(t * 70) * 0.012 * shake;
            // lean into the flight, but take off and land upright
            const flying = smooth(p, 0.02, 0.14) * (1 - smooth(p, 0.86, 0.97));
            path.getTangentAt(clamp(p, 0.001, 0.999), heading);
            if (p > 0.5) heading.y = Math.max(heading.y, -0.6 + flying * 0.2);
            turn.setFromUnitVectors(UP, heading.normalize());
            rocket.quaternion.identity().slerp(turn, flying);
            const burn = smooth(t, fire, fire + 0.25) * (1 - smooth(t, land - 0.1, land + 0.1));
            flame.visible = burn > 0.01;
            burnTime.value = t;
            flame.scale.set(burn, burn * (0.85 + Math.sin(t * 41) * 0.12 + Math.sin(t * 67) * 0.08), burn);

            puffs.forEach(({ m, ground, born, from, angle }) => {
                const a = span(t, born, born + (ground ? 2.1 : 1.5));
                m.visible = a > 0 && a < 1;
                if (!m.visible) return;
                const spread = 1 - (1 - a) ** 3;
                const far = ground ? 0.46 * spread : a * 0.05;
                m.position.set(from.x + Math.cos(angle) * far, from.y + (ground ? 0.05 + a * 0.2 : -a * 0.08), from.z + Math.sin(angle) * far * 0.7);
                m.scale.setScalar(ground ? 0.2 + spread * 0.42 : 0.1 + spread * 0.24);
                m.material.rotation = angle + a * (angle % 2 > 1 ? 0.7 : -0.7);
                m.material.color.copy(smokeTint);
                m.material.opacity = Math.min(1, a * 9) * (1 - a) ** 1.3 * (ground ? 0.85 : 0.7);
            });
        },
    };
};
