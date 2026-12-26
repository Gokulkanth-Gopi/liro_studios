import * as THREE from "three";
import { drawing, fill, label } from "./draw";
import { buildBook, matte, rod, turned } from "./furniture";
import { BRAND, box, mesh, plastic, puck } from "./models";
import { finish } from "./surface";

/** The small things that make the studio look used. All stand on y = 0 unless noted. */

export type Kit = {
    wood: THREE.Material;
    dark: THREE.Material;
    white: THREE.Material;
    steel: THREE.Material;
    ceramic: THREE.Material;
    paper: THREE.Material;
};

const up = (radius: number, depth: number, rim: number) => puck(radius, depth, rim).rotateX(-Math.PI / 2);

/** Cable lying along the given points. */
export const cord = (points: THREE.Vector3Tuple[], material: THREE.Material, r = 0.007) => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    return mesh(new THREE.TubeGeometry(curve, points.length * 7, r, 7), material);
};

/** Wall clock facing +z, showing ten past ten. */
export const buildClock = ({ wood, dark }: Kit) => {
    const g = new THREE.Group();
    const face = drawing(256, 256, (c) => {
        fill(c, "#fbfaf6", 0, 0, 256, 256);
        c.translate(128, 128);
        for (let i = 0; i < 60; i++) {
            c.save();
            c.rotate((i / 60) * Math.PI * 2);
            const hour = i % 5 === 0;
            fill(c, i === 0 ? "#58c83f" : "#1b2142", hour ? -3.5 : -1, -114, hour ? 7 : 2, hour ? 22 : 9);
            c.restore();
        }
    });
    g.add(mesh(new THREE.TorusGeometry(0.25, 0.022, 14, 72), wood, 0, 0, 0.022), mesh(puck(0.25, 0.012, 0.003), dark));
    g.add(mesh(new THREE.CircleGeometry(0.235, 56), new THREE.MeshStandardMaterial({ map: face, roughness: 0.6 }), 0, 0, 0.014));
    ([[0.12, 0.013, 0.95], [0.185, 0.009, -1.05]] as [number, number, number][]).forEach(([l, w, a], i) => {
        const hand = new THREE.Group();
        hand.add(mesh(box(w, l, 0.004, 0.0015), dark, 0, l / 2 - 0.02, 0.022 + i * 0.006));
        hand.rotation.z = a;
        g.add(hand);
    });
    g.add(mesh(puck(0.014, 0.02, 0.004), plastic(BRAND.green), 0, 0, 0.018));
    return g;
};

/** Cork board with pinned sketches, colour chips and notes, facing +z. */
export const buildMoodboard = ({ wood, paper }: Kit) => {
    const g = new THREE.Group();
    const [w, h] = [1.35, 0.95];
    g.add(mesh(box(w, h, 0.018, 0.003, 0.08), finish(matte("#c99b68", 0.95), "pile", { scale: 5, relief: 0.35 }), 0, 0, 0.012));
    [-1, 1].forEach((s) => g.add(mesh(box(w + 0.05, 0.03, 0.035, 0.005, 0.1), wood, 0, (s * (h + 0.02)) / 2, 0.018), mesh(box(0.03, h, 0.035, 0.005, 0.1), wood, (s * (w + 0.02)) / 2, 0, 0.018)));
    const sketch = (paint: (c: CanvasRenderingContext2D) => void) =>
        new THREE.MeshStandardMaterial({
            roughness: 0.8,
            map: drawing(192, 144, (c) => {
                fill(c, "#fdfcf7", 0, 0, 192, 144);
                paint(c);
            }),
        });
    const frames = sketch((c) => {
        for (let i = 0; i < 6; i++) {
            const [x, y] = [12 + (i % 3) * 58, 14 + Math.floor(i / 3) * 62];
            fill(c, i % 2 ? "#cfe9f5" : "#dfe4f7", x, y, 50, 36);
            fill(c, "#7d86ab", x, y + 42, 38, 4);
            fill(c, "#7d86ab", x + 14 + i, y + 12, 14, 24, 7);
        }
    });
    const mark = sketch((c) => {
        c.strokeStyle = "#3f4fae";
        c.lineWidth = 13;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(76, 26);
        c.lineTo(76, 84);
        c.quadraticCurveTo(76, 114, 118, 114);
        c.stroke();
        c.fillStyle = "#58c83f";
        c.beginPath();
        c.moveTo(82, 72);
        c.quadraticCurveTo(88, 34, 134, 26);
        c.quadraticCurveTo(130, 66, 82, 72);
        c.fill();
    });
    const wave = sketch((c) => {
        fill(c, "#74cde4", 0, 0, 192, 144);
        fill(c, "#3a97dc", 0, 92, 192, 52);
        fill(c, "#ffffff", 128, 22, 34, 34, 17);
        fill(c, "#8adb6c", 24, 58, 62, 70, 31);
    });
    const pins = [plastic(BRAND.green), plastic("#e8604c"), plastic(BRAND.blue)];
    const pin = (material: THREE.Material, pw: number, ph: number, x: number, y: number, tilt: number, i: number) => {
        const sheet = new THREE.Group();
        // paper bows away from the board towards its lower edge
        const geo = new THREE.PlaneGeometry(pw, ph, 4, 8);
        const p = geo.getAttribute("position");
        for (let k = 0; k < p.count; k++) p.setZ(k, 0.004 + (0.5 - p.getY(k) / ph) ** 2 * 0.022);
        geo.computeVertexNormals();
        sheet.add(mesh(geo, material), mesh(new THREE.SphereGeometry(0.012, 14, 10), pins[i % 3]!, 0, ph / 2 - 0.022, 0.014));
        sheet.position.set(x, y, 0.022);
        sheet.rotation.z = tilt;
        g.add(sheet);
    };
    pin(frames, 0.48, 0.36, -0.36, 0.2, 0.03, 0);
    pin(mark, 0.36, 0.27, 0.12, 0.26, -0.05, 1);
    pin(wave, 0.32, 0.24, 0.47, 0.17, 0.04, 2);
    ["#3f4fae", "#3a97dc", "#74cde4", "#58c83f", "#8adb6c"].forEach((c, i) => pin(matte(c, 0.7), 0.1, 0.15, -0.52 + i * 0.125, -0.2, Math.sin(i * 4) * 0.06, i));
    pin(paper, 0.26, 0.34, 0.26, -0.2, 0.05, 1);
    ["#ffd95e", "#ffb3a1", "#bfe8a9"].forEach((c, i) => pin(matte(c, 0.85), 0.12, 0.12, 0.52, 0.0 - i * 0.145, (i - 1) * 0.08, i));
    return g;
};

const buildSpeaker = ({ dark, steel }: Kit, shell: THREE.Material, h = 0.34) => {
    const g = new THREE.Group();
    const w = h * 0.62;
    g.add(mesh(box(w, h, h * 0.66, 0.01), shell, 0, h / 2, 0));
    const cone = matte("#2a2f45", 0.85);
    ([[h * 0.33, w * 0.37], [h * 0.76, w * 0.19]] as [number, number][]).forEach(([y, r]) => {
        g.add(mesh(new THREE.TorusGeometry(r, r * 0.13, 12, 40), dark, 0, y, h * 0.332));
        const dish = mesh(turned([[r, 0.02], [r * 0.45, 0.004], [r * 0.34, 0.002], [r * 0.28, 0.012], [0, 0.02]], 36), cone, 0, y, h * 0.332 - 0.008);
        dish.rotation.x = Math.PI / 2;
        g.add(dish, mesh(new THREE.TorusGeometry(r * 1.18, 0.002, 6, 40), steel, 0, y, h * 0.332));
    });
    return g;
};

/** Low sideboard with a record player, speakers and books. Front faces +z. */
export const buildSideboard = (kit: Kit) => {
    const { wood, dark, white, steel, ceramic, paper } = kit;
    const g = new THREE.Group();
    g.add(mesh(box(1.9, 0.03, 0.44, 0.006, 0.06), wood, 0, 0.565, 0), mesh(box(1.9, 0.03, 0.44, 0.006, 0.08), wood, 0, 0.175, 0));
    [-0.935, 0.935].forEach((x) => g.add(mesh(box(0.03, 0.36, 0.44, 0.006, 0.08), wood, x, 0.37, 0)));
    g.add(mesh(box(1.84, 0.36, 0.012, 0.002, 0.08), wood, 0, 0.37, -0.2));
    [-0.31, 0.31].forEach((x) => g.add(mesh(box(0.022, 0.36, 0.4, 0.004, 0.08), wood, x, 0.37, 0)));
    // sliding doors either side of an open bay full of records
    [-0.62, 0.62].forEach((x) => g.add(mesh(box(0.59, 0.35, 0.016, 0.005, 0.06), white, x, 0.37, 0.205), mesh(up(0.022, 0.006, 0.002).rotateX(Math.PI / 2), steel, x + (x < 0 ? 0.22 : -0.22), 0.37, 0.214)));
    const sleeves = ["#3f4fae", "#e9e2d0", "#58c83f", "#d9824e", "#74cde4", "#2b3158", "#f0c95a", "#3a97dc"].map((c) => matte(c, 0.7));
    for (let i = 0; i < 26; i++) {
        const s = mesh(box(0.0125, 0.29 + (i % 3) * 0.004, 0.29, 0.001, 0.15), sleeves[(i * 5) % 8]!, -0.275 + i * 0.0195, 0.338, 0.03 + Math.sin(i * 7) * 0.012);
        s.rotation.z = -0.03 - i * 0.002;
        g.add(s);
    }
    [[-0.8, 0.16], [0.8, 0.16], [-0.8, -0.16], [0.8, -0.16]].forEach(([x = 0, z = 0]) => g.add(rod([x * 1.06, 0, z * 1.1], [x, 0.165, z], 0.012, dark, 0.018)));

    // record player
    const deck = new THREE.Group();
    const vinyl = new THREE.MeshPhysicalMaterial({ color: "#11131f", roughness: 0.32, clearcoat: 0.6 });
    deck.add(mesh(box(0.46, 0.055, 0.36, 0.01), white, 0, 0.045, 0), mesh(up(0.155, 0.014, 0.004), steel, -0.05, 0.073, 0), mesh(up(0.15, 0.005, 0.002), vinyl, -0.05, 0.087, 0));
    for (let i = 0; i < 6; i++) deck.add(mesh(new THREE.TorusGeometry(0.065 + i * 0.015, 0.0007, 4, 56).rotateX(Math.PI / 2), dark, -0.05, 0.0922, 0));
    deck.add(mesh(up(0.05, 0.001, 0.0004), plastic(BRAND.green), -0.05, 0.0922, 0), mesh(up(0.004, 0.012, 0.001), steel, -0.05, 0.092, 0));
    deck.add(mesh(up(0.024, 0.03, 0.005), dark, 0.17, 0.073, -0.12), rod([0.17, 0.108, -0.15], [0.155, 0.106, 0.03], 0.0045, steel), rod([0.155, 0.106, 0.03], [0.075, 0.1, 0.085], 0.0045, steel), mesh(box(0.02, 0.01, 0.034, 0.003), dark, 0.068, 0.098, 0.092));
    deck.add(mesh(up(0.013, 0.014, 0.003), steel, 0.18, 0.073, 0.13), mesh(up(0.013, 0.014, 0.003), steel, 0.14, 0.073, 0.14));
    [[-0.18, 0.13], [0.18, 0.13], [-0.18, -0.13], [0.18, -0.13]].forEach(([x = 0, z = 0]) => deck.add(mesh(up(0.018, 0.02, 0.004), dark, x, 0, z)));
    deck.position.set(-0.1, 0.58, 0);
    g.add(deck);
    [-0.72, 0.52].forEach((x) => {
        const s = buildSpeaker(kit, wood);
        s.position.set(x, 0.58, 0);
        g.add(s);
    });
    // books lying down, a candle on top
    let y = 0.58;
    ([[0.05, BRAND.sky, 0.1], [0.04, "#ece5d6", -0.08], [0.032, BRAND.indigo, 0.2]] as [number, string, number][]).forEach(([t, c, a]) => {
        const holder = new THREE.Group();
        const b = buildBook(t, 0.26, 0.19, matte(c, 0.7), paper);
        b.rotation.z = Math.PI / 2;
        b.position.set(0.13, t / 2, 0);
        holder.add(b);
        holder.rotation.y = a;
        holder.position.set(0.79, y, 0);
        g.add(holder);
        y += t;
    });
    g.add(mesh(turned([[0, 0], [0.034, 0], [0.037, 0.005], [0.037, 0.07], [0.034, 0.072], [0.032, 0.055], [0, 0.055]], 36), ceramic, 0.79, 0.702, 0), rod([0.79, 0.755, 0], [0.791, 0.772, 0], 0.0015, dark));
    g.add(cord([[-0.72, 0.62, -0.1], [-0.55, 0.585, -0.17], [-0.2, 0.585, -0.19], [0.3, 0.585, -0.18], [0.52, 0.62, -0.1]], dark, 0.004));
    return g;
};

/** Folding chair with canvas seat and back. The sitter faces +z. */
export const buildDirectorChair = ({ wood, steel }: Kit, canvas: THREE.Material, up1: THREE.Material) => {
    const g = new THREE.Group();
    const bar = (a: THREE.Vector3Tuple, b: THREE.Vector3Tuple, w = 0.032, t = 0.02) => {
        const [p, q] = [new THREE.Vector3(...a), new THREE.Vector3(...b)];
        const m = mesh(box(w, p.distanceTo(q), t, 0.004, 0.1), up1);
        m.position.copy(p).lerp(q, 0.5);
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.sub(p).normalize());
        g.add(m);
    };
    [-1, 1].forEach((s) => {
        g.add(mesh(box(0.034, 0.028, 0.46, 0.006, 0.08), wood, s * 0.27, 0.02, 0), mesh(box(0.034, 0.028, 0.44, 0.006, 0.08), wood, s * 0.27, 0.5, 0), mesh(box(0.05, 0.022, 0.46, 0.008, 0.08), wood, s * 0.28, 0.72, 0.01));
        bar([s * 0.27, 0.5, 0.19], [s * 0.28, 0.715, 0.19]);
        bar([s * 0.27, 0.5, -0.19], [s * 0.28, 1.06, -0.21]);
        // crossed legs, front and back
        [0.17, -0.17].forEach((z) => bar([s * 0.27, 0.03, z + s * 0.011], [-s * 0.27, 0.49, z + s * 0.011]));
    });
    [0.17, -0.17].forEach((z) => g.add(mesh(puck(0.012, 0.05, 0.004), steel, 0, 0.26, z - 0.025)));
    const sag = (w: number, d: number, dip: number) => {
        const geo = new THREE.PlaneGeometry(w, d, 18, 10);
        const p = geo.getAttribute("position");
        for (let i = 0; i < p.count; i++) p.setZ(i, -dip * (1 - ((2 * p.getX(i)) / w) ** 2) + Math.sin(p.getY(i) * 40) * 0.0015);
        geo.computeVertexNormals();
        return geo;
    };
    g.add(mesh(sag(0.54, 0.4, 0.04).rotateX(-Math.PI / 2), canvas, 0, 0.518, 0), mesh(sag(0.57, 0.19, 0.03), canvas, 0, 0.95, -0.2));
    const name = label("LIRO", 0.09, "#ffffff", 800);
    name.position.set(0, 0.95, -0.236);
    name.rotation.y = Math.PI;
    g.add(name);
    return g;
};

/** Open flight case with lenses and a flash resting in foam. Opens towards +z. */
export const buildGearCase = ({ dark, steel, white }: Kit) => {
    const g = new THREE.Group();
    const [w, h, d] = [0.72, 0.2, 0.46];
    const shell = finish(matte("#2c3252", 0.55), "powder");
    const foam = finish(matte("#3b4160", 1), "pile", { scale: 6, relief: 0.4 });
    g.add(mesh(box(w, 0.02, d, 0.008, 0.08), shell, 0, 0.012, 0));
    [-1, 1].forEach((s) => g.add(mesh(box(w, h, 0.02, 0.008, 0.08), shell, 0, h / 2, (s * (d - 0.02)) / 2), mesh(box(0.02, h, d - 0.02, 0.008, 0.08), shell, (s * (w - 0.02)) / 2, h / 2, 0)));
    g.add(mesh(box(w - 0.04, 0.1, d - 0.04, 0.004, 0.04), foam, 0, 0.085, 0));
    [-0.24, 0, 0.24].forEach((x) => g.add(mesh(box(0.02, 0.17, 0.012, 0.004), shell, x, 0.1, d / 2 + 0.004)));
    [-0.2, 0.2].forEach((x) => g.add(mesh(box(0.06, 0.05, 0.014, 0.004), steel, x, 0.17, d / 2 + 0.006)));
    g.add(cord([[-0.08, 0.13, d / 2], [-0.075, 0.12, d / 2 + 0.035], [0, 0.118, d / 2 + 0.045], [0.075, 0.12, d / 2 + 0.035], [0.08, 0.13, d / 2]], dark, 0.009));
    const lid = new THREE.Group();
    lid.add(mesh(box(w, d, 0.02, 0.008, 0.08), shell, 0, d / 2, -0.05), mesh(box(w - 0.05, d - 0.05, 0.04, 0.012, 0.05), foam, 0, d / 2, -0.022));
    [-1, 1].forEach((s) => lid.add(mesh(box(w, 0.018, 0.07, 0.006, 0.1), shell, 0, d / 2 + (s * (d - 0.018)) / 2, -0.022), mesh(box(0.018, d, 0.07, 0.006, 0.1), shell, (s * (w - 0.018)) / 2, d / 2, -0.022)));
    const sticker = label("LIRO", 0.07, "#dfe6ff", 800);
    sticker.position.set(0, d / 2, 0.0);
    lid.add(sticker);
    lid.position.set(0, h, -d / 2 + 0.01);
    lid.rotation.x = -0.3;
    g.add(lid);
    // lenses standing in their cut-outs
    const glass = new THREE.MeshPhysicalMaterial({ color: "#141b52", roughness: 0.05, clearcoat: 1, iridescence: 0.8 });
    ([[-0.23, 0.055, 0.15, BRAND.green], [-0.07, 0.048, 0.1, BRAND.blue], [0.07, 0.042, 0.08, "#e8604c"]] as [number, number, number, string][]).forEach(([x, r, l, c], i) => {
        const body = i === 1 ? white : dark;
        const y = 0.1;
        g.add(mesh(new THREE.TorusGeometry(r * 1.2, 0.006, 8, 36).rotateX(Math.PI / 2), foam, x, 0.137, 0.02));
        g.add(mesh(turned([[0, 0], [r * 0.86, 0], [r * 0.9, l * 0.35], [r, l * 0.4], [r, l * 0.75], [r * 1.06, l * 0.8], [r * 1.06, l], [r * 0.92, l], [r * 0.88, l * 0.93]], 44), body, x, y, 0.02));
        g.add(mesh(new THREE.TorusGeometry(r * 1.01, 0.0025, 8, 44).rotateX(Math.PI / 2), plastic(c), x, y + l * 0.37, 0.02));
        const dome = mesh(new THREE.SphereGeometry(r * 0.9, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), glass, x, y + l * 0.92, 0.02);
        dome.scale.y = 0.25;
        g.add(dome);
    });
    g.add(mesh(box(0.09, 0.08, 0.2, 0.012), dark, 0.23, 0.15, 0.03), mesh(box(0.1, 0.04, 0.07, 0.01), white, 0.23, 0.17, -0.1));
    [-0.12, 0.0, 0.1].forEach((x) => g.add(mesh(box(0.07, 0.022, 0.05, 0.004), x ? dark : white, x, 0.145, 0.15)));
    return g;
};

/** Gaffer tape: two rolls stacked, one leaning on them. */
export const buildTape = ({ paper }: Kit) => {
    const g = new THREE.Group();
    const roll = (c: string) => {
        const r = new THREE.Group();
        r.add(mesh(turned([[0.04, 0], [0.075, 0], [0.077, 0.002], [0.077, 0.046], [0.075, 0.048], [0.04, 0.048]], 44), finish(matte(c, 0.6), "weave", { scale: 12, relief: 0.15 })));
        r.add(mesh(turned([[0.0402, 0.048], [0.036, 0.048], [0.036, 0], [0.0402, 0]], 36), paper));
        return r;
    };
    const [a, b, c] = [roll(BRAND.ink), roll(BRAND.green), roll("#f1ede2")];
    b.position.set(0.012, 0.049, 0.006);
    c.position.set(0.125, 0.074, 0.02);
    c.rotation.z = 1.32;
    g.add(a, b, c);
    return g;
};

/** Five-in-one reflector standing on its edge, tilted back. Faces +z. */
export const buildReflector = ({ dark }: Kit) => {
    const g = new THREE.Group();
    const silver = finish(new THREE.MeshStandardMaterial({ color: "#e4e8f0", roughness: 0.36, metalness: 0.75, side: THREE.DoubleSide }), "weave", { scale: 3, relief: 0.12 });
    const R = 0.46;
    const sheet = new THREE.CircleGeometry(R, 64);
    const wide = new THREE.RingGeometry(0.001, R, 56, 10);
    sheet.dispose();
    const p = wide.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
        const r = Math.hypot(p.getX(i), p.getY(i)) / R;
        p.setZ(i, Math.sin(Math.atan2(p.getY(i), p.getX(i)) * 7) * 0.006 * r * (1 - r) * 4);
    }
    wide.computeVertexNormals();
    g.add(mesh(wide, silver, 0, R, 0), mesh(new THREE.TorusGeometry(R, 0.011, 10, 80), dark, 0, R, 0));
    g.add(mesh(box(0.1, 0.03, 0.012, 0.005), dark, 0, R * 2 + 0.018, 0));
    return g;
};

/** Colour checker card on a small foot. Faces +z. */
export const buildColourCard = ({ dark }: Kit) => {
    const g = new THREE.Group();
    const chips = ["#735244", "#c29682", "#627a9d", "#576c43", "#8580b1", "#67bdaa", "#d67e2c", "#505ba6", "#c15a63", "#5e3c6c", "#9dbc40", "#e0a32e", "#383d96", "#469449", "#af363c", "#e7c71f", "#bb5695", "#0885a1", "#f3f3f2", "#c8c8c8", "#a0a0a0", "#7a7a79", "#555555", "#343434"];
    const map = drawing(264, 184, (c) => {
        fill(c, "#15171f", 0, 0, 264, 184);
        chips.forEach((k, i) => fill(c, k, 10 + (i % 6) * 42, 10 + Math.floor(i / 6) * 42, 35, 35, 2));
    });
    g.add(mesh(box(0.23, 0.165, 0.007, 0.003), dark, 0, 0.09, 0), mesh(new THREE.PlaneGeometry(0.22, 0.153), new THREE.MeshStandardMaterial({ map, roughness: 0.75 }), 0, 0.09, 0.0042), mesh(box(0.08, 0.012, 0.06, 0.004), dark, 0, 0.006, 0));
    g.rotation.x = -0.12;
    return g;
};

/** Everything that gathers on an edit desk; heights are measured from the desk top. */
export const buildDeskThings = (kit: Kit, glow: THREE.Material) => {
    const { dark, white, steel, ceramic, wood } = kit;
    const g = new THREE.Group();
    // jointed task lamp
    const lamp = new THREE.Group();
    const green = plastic(BRAND.green);
    lamp.add(mesh(up(0.075, 0.018, 0.006), green), rod([0, 0.015, 0], [-0.07, 0.3, 0], 0.007, steel), rod([0.012, 0.015, 0], [-0.058, 0.3, 0], 0.004, steel), rod([-0.066, 0.3, 0], [0.12, 0.5, 0.05], 0.007, steel));
    [[-0.066, 0.3, 0], [0.12, 0.5, 0.05]].forEach(([x = 0, y = 0, z = 0]) => lamp.add(mesh(new THREE.SphereGeometry(0.014, 16, 12), dark, x, y, z)));
    const head = new THREE.Group();
    const cone = green.clone();
    cone.side = THREE.DoubleSide;
    head.add(mesh(turned([[0.02, 0.09], [0.028, 0.085], [0.035, 0.05], [0.07, 0.0], [0.072, -0.004]], 40), cone), mesh(new THREE.SphereGeometry(0.026, 20, 14), glow, 0, 0.02, 0));
    head.position.set(0.14, 0.44, 0.07);
    head.rotation.set(-0.35, 0, 0.35);
    lamp.add(head);
    lamp.position.set(-1.18, 0, -0.27);
    g.add(lamp);
    // headphones on a stand
    const cans = new THREE.Group();
    cans.add(mesh(up(0.06, 0.014, 0.005), wood), rod([0, 0.01, 0], [0, 0.27, 0], 0.008, steel), mesh(box(0.05, 0.016, 0.05, 0.007), wood, 0, 0.272, 0));
    cans.add(mesh(new THREE.TorusGeometry(0.088, 0.009, 12, 40, Math.PI), dark, 0, 0.2, 0), mesh(new THREE.TorusGeometry(0.08, 0.006, 10, 40, Math.PI * 0.7).rotateZ(Math.PI * 0.15), green, 0, 0.2, 0));
    [-1, 1].forEach((s) => cans.add(mesh(puck(0.044, 0.026, 0.01).rotateY((s * Math.PI) / 2), white, s * 0.082, 0.185, 0), mesh(new THREE.TorusGeometry(0.032, 0.013, 12, 32).rotateY(Math.PI / 2), dark, s * 0.074, 0.185, 0)));
    cans.position.set(1.14, 0, -0.22);
    cans.rotation.y = -0.4;
    g.add(cans);
    // pens in a cup, tablet with its stylus, sticky notes
    const cup = new THREE.Group();
    cup.add(mesh(turned([[0, 0], [0.034, 0], [0.037, 0.004], [0.037, 0.1], [0.033, 0.1], [0.032, 0.01]], 36), ceramic));
    [BRAND.green, BRAND.blue, "#e8604c", "#f0c95a", BRAND.ink].forEach((c, i) => {
        const a = i * 1.26;
        const pen = matte(c, 0.5);
        cup.add(rod([Math.cos(a) * 0.012, 0.01, Math.sin(a) * 0.012], [Math.cos(a) * 0.042, 0.16 + (i % 3) * 0.012, Math.sin(a) * 0.042], 0.0045, pen));
    });
    cup.position.set(1.1, 0, 0.12);
    g.add(cup);
    const tablet = new THREE.Group();
    tablet.add(mesh(box(0.34, 0.01, 0.23, 0.004), dark, 0, 0.005, 0), mesh(box(0.25, 0.001, 0.17, 0.0004), matte("#3a4163", 0.85), 0.03, 0.0105, 0), rod([0.02, 0.016, 0.05], [0.13, 0.02, -0.05], 0.005, white, 0.0035));
    for (let i = 0; i < 4; i++) tablet.add(mesh(box(0.024, 0.003, 0.03, 0.001), white, -0.135, 0.0105, -0.06 + i * 0.04));
    tablet.position.set(-0.72, 0, 0.3);
    tablet.rotation.y = 0.08;
    g.add(tablet);
    ["#ffd95e", "#bfe8a9"].forEach((c, i) => {
        const pad = mesh(box(0.075, 0.012, 0.075, 0.001), matte(c, 0.85), 0.93 + i * 0.03, 0.006 + i * 0.012, 0.36);
        pad.rotation.y = 0.2 + i * 0.35;
        g.add(pad);
    });
    return g;
};

/** Wire waste basket with crumpled paper in and beside it. */
export const buildBin = ({ dark, paper }: Kit) => {
    const g = new THREE.Group();
    [[0.105, 0.006], [0.12, 0.1], [0.135, 0.2], [0.148, 0.29]].forEach(([r = 0, y = 0], i) => g.add(mesh(new THREE.TorusGeometry(r, i === 3 ? 0.006 : 0.003, 6, 44).rotateX(Math.PI / 2), dark, 0, y, 0)));
    for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2;
        g.add(rod([Math.cos(a) * 0.105, 0.006, Math.sin(a) * 0.105], [Math.cos(a) * 0.148, 0.29, Math.sin(a) * 0.148], 0.002, dark));
    }
    g.add(mesh(up(0.105, 0.005, 0.002), dark));
    ([[0.02, 0.07, 0.02, 1], [-0.045, 0.1, -0.03, 2], [0.04, 0.15, -0.03, 3], [-0.02, 0.17, 0.05, 4], [0.24, 0.04, 0.12, 5]] as [number, number, number, number][]).forEach(([x, y, z, seed]) => {
        const geo = new THREE.IcosahedronGeometry(0.048, 3);
        const p = geo.getAttribute("position");
        const v = new THREE.Vector3();
        for (let i = 0; i < p.count; i++) {
            v.fromBufferAttribute(p, i);
            const fold = Math.abs(Math.sin(v.x * 90 + seed * 3) + Math.sin(v.y * 110 + seed) + Math.sin(v.z * 100 + v.x * 60));
            v.multiplyScalar(0.8 + fold * 0.12);
            p.setXYZ(i, v.x, v.y, v.z);
        }
        geo.computeVertexNormals();
        g.add(mesh(geo, paper, x, y, z));
    });
    return g;
};

/** Knitted floor cushion, gathered into a button. */
export const buildPouf = (wool: THREE.Material, button: THREE.Material) => {
    const g = new THREE.Group();
    const profile: [number, number][] = [];
    for (let i = 0; i <= 26; i++) {
        const a = -Math.PI / 2 + (i / 26) * Math.PI;
        profile.push([Math.cos(a) ** 0.55 * 0.33, 0.165 + Math.sin(a) * 0.165 - (i > 22 ? (i - 22) * 0.004 : 0)]);
    }
    const geo = turned(profile, 120);
    const p = geo.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
        const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
        // twenty soft lobes, twisting a little as they climb
        const k = 1 + Math.abs(Math.sin(Math.atan2(z, x) * 10 + y * 5)) * 0.055 - 0.03;
        p.setXYZ(i, x * k, y, z * k);
    }
    geo.computeVertexNormals();
    g.add(mesh(geo, wool), mesh(new THREE.SphereGeometry(0.028, 18, 12).scale(1, 0.5, 1), button, 0, 0.318, 0));
    return g;
};
