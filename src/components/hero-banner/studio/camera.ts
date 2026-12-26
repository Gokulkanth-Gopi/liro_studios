import * as THREE from "three";
import { drawing, label, ringText } from "./draw";
import { BRAND, box, mesh, plastic, puck } from "./models";
import { pack } from "./pack";
import { finish } from "./surface";

/** Size of the rear screen, in model units (3:2). */
export const LCD = { w: 0.99, h: 0.66, at: new THREE.Vector3(0.17, -0.06, -0.335) };
/** Centre of the front glass, in model units. */
const GLASS = new THREE.Vector3(0.1, -0.06, 1.0);

const metal = (color = "#c6cad6", roughness = 0.3) => finish(new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.95 }), "brushed");

/** Dial with a knurled edge, standing on y. */
const dial = (radius: number, height: number, material: THREE.Material, top: THREE.Material, teeth = 40) => {
    const g = new THREE.Group();
    g.add(mesh(new THREE.CylinderGeometry(radius * 0.95, radius * 0.95, height, 48), material, 0, height / 2, 0));
    const ridge = new THREE.InstancedMesh(new THREE.BoxGeometry(radius * 0.08, height * 0.8, radius * 0.1), material, teeth);
    const m = new THREE.Object3D();
    for (let i = 0; i < teeth; i++) {
        const a = (i / teeth) * Math.PI * 2;
        m.position.set(Math.cos(a) * radius * 0.96, height / 2, Math.sin(a) * radius * 0.96);
        m.rotation.y = -a;
        m.updateMatrix();
        ridge.setMatrixAt(i, m.matrix);
    }
    g.add(ridge, mesh(new THREE.CylinderGeometry(radius * 0.8, radius * 0.86, height * 0.14, 48), top, 0, height * 1.05, 0));
    return g;
};

/** Neck strap hanging from both lugs, turning from edge-on at the sides to face-on in its loop. */
const buildStrap = (material: THREE.Material) => {
    const path = new THREE.CatmullRomCurve3(
        ([[0.99, 0.33, 0.05], [1.06, 0.05, 0.02], [1.05, -0.45, -0.12], [0.78, -0.98, -0.34], [0.12, -1.22, -0.44], [-0.6, -1.02, -0.36], [-1.0, -0.5, -0.16], [-1.06, 0.02, 0.0], [-0.99, 0.33, 0.05]] as [number, number, number][]).map((p) => new THREE.Vector3(...p))
    );
    const STEPS = 90;
    const position: number[] = [];
    const index: number[] = [];
    const across = new THREE.Vector3();
    for (let i = 0; i <= STEPS; i++) {
        const t = i / STEPS;
        const at = path.getPointAt(t);
        const along = path.getTangentAt(t);
        const turn = THREE.MathUtils.smoothstep(Math.sin(t * Math.PI), 0.35, 0.95);
        across.set(0, turn, 1 - turn).addScaledVector(along, -across.dot(along)).normalize();
        // narrow where it threads through the lugs
        const half = 0.03 + 0.045 * THREE.MathUtils.smoothstep(Math.min(t, 1 - t), 0.03, 0.12);
        for (let k = 0; k <= 4; k++) at.clone().addScaledVector(across, (k / 2 - 1) * half).toArray(position, position.length);
        if (i < STEPS)
            for (let k = 0; k < 4; k++) {
                const q = i * 5 + k;
                index.push(q, q + 1, q + 5, q + 1, q + 6, q + 5);
            }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
    geo.setIndex(index);
    geo.computeVertexNormals();
    return mesh(geo, material);
};

/**
 * The studio's camera: a mirrorless body with grip, dials, engraved lens and working-looking
 * back. The lens points along +z and the rear screen faces -z. Body is about 1.9 units wide.
 */
export const buildProCamera = (screen: THREE.Material, strap = false) => {
    const g = new THREE.Group();
    // enamelled metal and rubberised controls
    const white = finish(new THREE.MeshPhysicalMaterial({ color: "#f1f1ee", roughness: 0.46, clearcoat: 0.35, clearcoatRoughness: 0.3 }), "powder", { scale: 5, relief: 0.1, tint: 0.4 });
    const ink = finish(new THREE.MeshPhysicalMaterial({ color: "#171b30", roughness: 0.55, clearcoat: 0.15, clearcoatRoughness: 0.4 }), "powder", { scale: 5, relief: 0.16 });
    const green = plastic(BRAND.green);
    const steel = metal();
    const leather = finish(new THREE.MeshPhysicalMaterial({ color: "#35449f", roughness: 0.6, clearcoat: 0.12, clearcoatRoughness: 0.5 }), "leather", { scale: 1.7 });

    // --- body
    g.add(mesh(box(1.9, 1.04, 0.56, 0.13), white));
    g.add(mesh(box(1.918, 0.66, 0.578, 0.11), leather, 0, -0.1, 0));
    g.add(mesh(box(1.922, 0.024, 0.582, 0.012), steel, 0, 0.245, 0), mesh(box(1.922, 0.024, 0.582, 0.012), steel, 0, -0.445, 0));
    g.add(mesh(box(0.4, 0.98, 0.36, 0.16), leather, -0.77, -0.03, 0.27));
    [-1, 1].forEach((s) => {
        const lug = mesh(new THREE.TorusGeometry(0.055, 0.014, 12, 32), steel, s * 0.975, 0.36, 0.05);
        lug.rotation.y = Math.PI / 2;
        g.add(lug);
    });
    g.add(mesh(puck(0.09, 0.03, 0.01).rotateX(Math.PI / 2), steel, 0.1, -0.52, 0));

    // screws, with their slots
    ([[-0.55, 0.36, 1], [0.86, 0.4, 1], [0.86, -0.46, 1], [-0.86, 0.4, -1], [0.88, 0.4, -1], [0.88, -0.46, -1], [-0.88, -0.46, -1]] as [number, number, number][]).forEach(([x, y, s], i) => {
        const screw = new THREE.Group();
        screw.add(mesh(puck(0.022, 0.008, 0.004), steel), mesh(box(0.034, 0.006, 0.003, 0.001), ink, 0, 0, 0.0075));
        screw.position.set(x, y, s * 0.278);
        screw.rotation.set(0, s > 0 ? 0 : Math.PI, i * 1.3);
        g.add(screw);
    });

    // --- viewfinder hump, hot shoe, name plate
    const hump = new THREE.Shape();
    hump.moveTo(-0.36, 0);
    hump.lineTo(-0.25, 0.3);
    hump.quadraticCurveTo(-0.23, 0.34, -0.18, 0.34);
    hump.lineTo(0.18, 0.34);
    hump.quadraticCurveTo(0.23, 0.34, 0.25, 0.3);
    hump.lineTo(0.36, 0);
    hump.closePath();
    const humpGeo = new THREE.ExtrudeGeometry(hump, { depth: 0.44, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 6, curveSegments: 12 });
    g.add(mesh(humpGeo, white, 0.1, 0.48, -0.2));
    const name = label("LIRO", 0.17, BRAND.indigo, 800);
    name.position.set(0.1, 0.665, 0.284);
    g.add(name);
    g.add(mesh(box(0.26, 0.03, 0.24, 0.01), steel, 0.1, 0.862, 0.0), mesh(box(0.035, 0.03, 0.24, 0.01), steel, -0.02, 0.89, 0), mesh(box(0.035, 0.03, 0.24, 0.01), steel, 0.22, 0.89, 0));

    // --- top plate
    const mode = dial(0.16, 0.13, steel, plastic(BRAND.indigo));
    mode.position.set(0.68, 0.5, -0.02);
    const modeFace = new THREE.Mesh(
        new THREE.CircleGeometry(0.128, 48).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ map: ringText("PASM•▶C2", 256, 88, 40, "#ffffff"), transparent: true, depthWrite: false })
    );
    modeFace.position.y = 0.148;
    mode.add(modeFace);
    const exposure = dial(0.125, 0.1, steel, ink, 34);
    exposure.position.set(-0.42, 0.5, -0.08);
    const collar = mesh(new THREE.TorusGeometry(0.095, 0.02, 14, 48).rotateX(Math.PI / 2), steel, -0.76, 0.525, 0.16);
    const shutter = mesh(puck(0.075, 0.075, 0.025).rotateX(-Math.PI / 2), green, -0.76, 0.5, 0.16);
    const wheel = dial(0.075, 0.09, ink, ink, 24);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(-0.71, 0.42, 0.4);
    g.add(mode, exposure, collar, shutter, wheel);

    // --- front details
    g.add(mesh(puck(0.045, 0.02, 0.008), new THREE.MeshStandardMaterial({ color: "#ffb347", emissive: "#ff9a3c", emissiveIntensity: 0.5 }), -0.44, 0.34, 0.275));
    g.add(mesh(puck(0.06, 0.05, 0.015), steel, 0.72, -0.24, 0.27));
    const strapMark = label("50 MP", 0.075, "#dfe6ff");
    strapMark.position.set(0.77, 0.12, 0.292);
    g.add(strapMark);

    // --- lens, from the mount forward
    const lens = new THREE.Group();
    lens.position.set(GLASS.x, GLASS.y, 0.26);
    const tube = (r0: number, r1: number, z: number, d: number, m: THREE.Material) => {
        const t = mesh(new THREE.CylinderGeometry(r1, r0, d, 96, 1, true).rotateX(Math.PI / 2), m, 0, 0, z + d / 2);
        // close the step to the next, narrower section
        const step = mesh(new THREE.RingGeometry(0.35, r1, 96), m, 0, 0, z + d);
        const under = mesh(new THREE.RingGeometry(0.35, r0, 96).rotateY(Math.PI), m, 0, 0, z);
        lens.add(t, step, under);
        return t;
    };
    tube(0.47, 0.47, 0, 0.06, steel);
    tube(0.44, 0.44, 0.06, 0.1, white);
    // aperture ring with its numbers
    const stops = drawing(2048, 96, (c) => {
        c.fillStyle = "#ffffff";
        c.fillRect(0, 0, 2048, 96);
        c.font = "700 52px Inter, system-ui, sans-serif";
        c.textAlign = "center";
        c.textBaseline = "middle";
        const marks = ["1.4", "2", "2.8", "4", "5.6", "8", "11", "16"];
        for (let i = 0; i < 16; i++) {
            c.fillStyle = i % 8 === 2 ? "#3aa524" : BRAND.indigo;
            c.fillText(marks[i % 8]!, 64 + i * 128, 50);
            c.fillRect(127 + i * 128, 30, 3, 36);
        }
    });
    const numbers = new THREE.MeshPhysicalMaterial({ map: stops, roughness: 0.4, clearcoat: 0.6 });
    lens.add(mesh(new THREE.CylinderGeometry(0.462, 0.462, 0.13, 96, 1, true).rotateY(-0.35).rotateX(Math.PI / 2), numbers, 0, 0, 0.225));
    tube(0.45, 0.45, 0.16, 0.13, white);
    lens.add(mesh(new THREE.TorusGeometry(0.455, 0.018, 16, 96), green, 0, 0, 0.31));
    // ribbed focus ring
    tube(0.455, 0.455, 0.32, 0.26, ink);
    const RIBS = 72;
    const ribs = new THREE.InstancedMesh(box(0.024, 0.026, 0.22, 0.008), plastic(BRAND.indigo, { roughness: 0.5 }), RIBS);
    ribs.castShadow = true;
    const o = new THREE.Object3D();
    for (let i = 0; i < RIBS; i++) {
        const a = (i / RIBS) * Math.PI * 2;
        o.position.set(Math.cos(a) * 0.462, Math.sin(a) * 0.462, 0.45);
        o.rotation.z = a + Math.PI / 2;
        o.updateMatrix();
        ribs.setMatrixAt(i, o.matrix);
    }
    lens.add(ribs);
    tube(0.45, 0.47, 0.58, 0.07, white);
    const bell = mesh(
        new THREE.LatheGeometry(
            ([[0.47, 0.65], [0.5, 0.7], [0.505, 0.8], [0.495, 0.825], [0.47, 0.83], [0.455, 0.815], [0.45, 0.78]] as [number, number][]).map(([r, z]) => new THREE.Vector2(r, z)),
            96
        ).rotateX(Math.PI / 2),
        plastic(BRAND.ink, { side: THREE.DoubleSide, roughness: 0.42, clearcoat: 0.5 })
    );
    lens.add(bell, mesh(new THREE.TorusGeometry(0.483, 0.014, 14, 96), green, 0, 0, 0.83));
    // the well behind the front glass stays dark, so the coated rings inside read as depth
    const well = new THREE.MeshStandardMaterial({ color: "#060919", roughness: 0.9, side: THREE.DoubleSide });
    lens.add(mesh(new THREE.LatheGeometry([[0.45, 0.78], [0.33, 0.775], [0.32, 0.66], [0.26, 0.6], [0.25, 0.48], [0.16, 0.42], [0.15, 0.3], [0.001, 0.28]].map(([r = 0, z = 0]) => new THREE.Vector2(r, z)), 96).rotateX(Math.PI / 2), well));
    const engraving = new THREE.Mesh(
        new THREE.RingGeometry(0.33, 0.45, 96, 1),
        new THREE.MeshBasicMaterial({ map: ringText("LIRO OPTICS   50mm  1:1.4   SALEM   ", 1024, 436, 44, "#ffffff"), transparent: true, depthWrite: false })
    );
    engraving.position.z = 0.785;
    lens.add(engraving);
    // glass stack
    ([[0.318, 0.7, BRAND.sky], [0.25, 0.61, BRAND.blue], [0.155, 0.44, BRAND.leaf]] as [number, number, string][]).forEach(([r, z, c]) =>
        lens.add(mesh(new THREE.TorusGeometry(r, 0.012, 12, 72), plastic(c, { emissive: new THREE.Color(c), emissiveIntensity: 0.4 }), 0, 0, z))
    );
    const glass = mesh(
        new THREE.SphereGeometry(0.33, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2),
        new THREE.MeshPhysicalMaterial({ color: "#2a3cc0", roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0, iridescence: 1, iridescenceIOR: 1.7, transparent: true, opacity: 0.13, depthWrite: false }),
        0, 0, 0.66
    );
    glass.scale.z = 0.24;
    glass.castShadow = false;
    lens.add(glass);
    // window-shaped highlights of the softboxes
    const shine = new THREE.MeshBasicMaterial({ color: "#e8f3ff", transparent: true, opacity: 0.5, depthWrite: false });
    ([[-0.13, 0.13, 0.13, 0.5], [0.14, -0.15, 0.06, 0.28]] as [number, number, number, number][]).forEach(([x, y, size, opacity]) => {
        const s = new THREE.Shape();
        s.moveTo(-size / 2, -size / 2);
        s.quadraticCurveTo(-size * 0.62, 0, -size * 0.42, size / 2);
        s.quadraticCurveTo(0, size * 0.66, size / 2, size * 0.56);
        s.quadraticCurveTo(size * 0.42, 0, size * 0.46, -size * 0.42);
        s.quadraticCurveTo(0, -size * 0.38, -size / 2, -size / 2);
        const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 12), shine.clone());
        m.material.opacity = opacity;
        m.position.set(x, y, 0.757);
        lens.add(m);
    });
    g.add(lens);
    const front = new THREE.Object3D();
    front.position.copy(GLASS);
    g.add(front);

    // --- back: screen, eyecup, controls
    g.add(mesh(box(1.14, 0.8, 0.09, 0.05), ink, LCD.at.x, LCD.at.y, -0.285));
    const lcd = new THREE.Mesh(new THREE.PlaneGeometry(LCD.w, LCD.h), screen);
    lcd.position.copy(LCD.at);
    lcd.rotation.y = Math.PI;
    g.add(lcd);
    g.add(mesh(box(0.42, 0.28, 0.16, 0.08), ink, 0.1, 0.66, -0.29));
    const eye = mesh(box(0.27, 0.16, 0.03, 0.014), new THREE.MeshPhysicalMaterial({ color: "#10163f", roughness: 0.05, clearcoat: 1 }), 0.1, 0.66, -0.365);
    g.add(eye);
    const pad = new THREE.Group();
    pad.add(mesh(new THREE.TorusGeometry(0.105, 0.032, 16, 56), steel), mesh(puck(0.05, 0.04, 0.015).rotateY(Math.PI), green, 0, 0, 0.005));
    for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const dot = mesh(new THREE.SphereGeometry(0.01, 10, 8), white, Math.cos(a) * 0.105, Math.sin(a) * 0.105, -0.032);
        pad.add(dot);
    }
    pad.position.set(-0.66, -0.12, -0.3);
    g.add(pad);
    const stick = mesh(new THREE.SphereGeometry(0.045, 24, 16), ink, -0.55, 0.13, -0.32);
    g.add(stick);
    ([[-0.76, 0.11, "MENU"], [-0.58, -0.36, "PLAY"], [-0.78, -0.36, "DEL"]] as [number, number, string][]).forEach(([x, y, t]) => {
        g.add(mesh(puck(0.045, 0.035, 0.012).rotateY(Math.PI), white, x, y, -0.285));
        const l = label(t, 0.045, "#dfe6ff");
        l.position.set(x, y + 0.075, -0.2925);
        l.rotation.y = Math.PI;
        g.add(l);
    });
    g.add(mesh(box(0.14, 0.32, 0.12, 0.06), leather, -0.9, 0.02, -0.26));

    // --- small parts of the back
    const rear = (text: string, h: number, x: number, y: number, z: number, color = "#dfe6ff", weight = 600) => {
        const l = label(text, h, color, weight);
        l.position.set(x, y, z);
        l.rotation.y = Math.PI;
        g.add(l);
    };
    const hole = new THREE.MeshStandardMaterial({ color: "#05070f", roughness: 1 });
    ([[-0.56, "AF-ON"], [-0.78, "AEL"]] as [number, string][]).forEach(([x, t]) => {
        g.add(mesh(puck(0.036, 0.03, 0.01).rotateY(Math.PI), ink, x, 0.33, -0.272));
        rear(t, 0.036, x, 0.39, -0.2835, BRAND.indigo, 700);
    });
    g.add(mesh(puck(0.036, 0.03, 0.01).rotateY(Math.PI), ink, 0.85, 0.33, -0.272));
    rear("LIRO", 0.036, LCD.at.x, LCD.at.y - 0.363, -0.3315, "#aab6ea", 800);
    // rubber ribs of the eyecup, dioptre wheel, tally lamp and speaker
    const [rw, rh, rr] = [0.217, 0.147, 0.085];
    const rib = new THREE.Shape();
    rib.moveTo(-rw + rr, -rh).lineTo(rw - rr, -rh).quadraticCurveTo(rw, -rh, rw, -rh + rr).lineTo(rw, rh - rr).quadraticCurveTo(rw, rh, rw - rr, rh);
    rib.lineTo(-rw + rr, rh).quadraticCurveTo(-rw, rh, -rw, rh - rr).lineTo(-rw, -rh + rr).quadraticCurveTo(-rw, -rh, -rw + rr, -rh);
    [-0.235, -0.265, -0.295].forEach((z) => g.add(mesh(new THREE.ExtrudeGeometry(rib, { depth: 0.008, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2, curveSegments: 10 }), ink, 0.1, 0.66, z)));
    const dioptre = dial(0.045, 0.035, steel, ink, 20);
    dioptre.position.set(0.325, 0.68, -0.29);
    dioptre.rotation.z = -Math.PI / 2;
    g.add(dioptre);
    g.add(mesh(new THREE.SphereGeometry(0.012, 14, 10), new THREE.MeshStandardMaterial({ color: "#58c83f", emissive: "#58c83f", emissiveIntensity: 0.9 }), 0.85, 0.05, -0.29));
    for (let i = 0; i < 9; i++) g.add(mesh(puck(0.0075, 0.003, 0.001).rotateY(Math.PI), hole, 0.82 + (i % 3) * 0.028, -0.1 - Math.floor(i / 3) * 0.028, -0.288));

    // --- small parts of the top: shoe contacts, record button, power lever, dial marks
    const brass = new THREE.MeshStandardMaterial({ color: "#e2bd6b", roughness: 0.3, metalness: 0.9 });
    ([[0.1, 0.02], [0.05, 0.055], [0.15, 0.055], [0.05, -0.03], [0.15, -0.03]] as [number, number][]).forEach(([x, z]) => g.add(mesh(puck(0.012, 0.004, 0.001).rotateX(-Math.PI / 2), brass, x, 0.876, z)));
    g.add(mesh(puck(0.032, 0.03, 0.01).rotateX(-Math.PI / 2), plastic("#e5483a"), -0.6, 0.506, 0.17), mesh(new THREE.TorusGeometry(0.037, 0.006, 10, 32).rotateX(Math.PI / 2), steel, -0.6, 0.521, 0.17));
    const lever = mesh(box(0.075, 0.022, 0.035, 0.008), ink, -0.86, 0.53, 0.2);
    lever.rotation.y = 0.4;
    g.add(lever);
    const steps = new THREE.Mesh(
        new THREE.CircleGeometry(0.098, 40).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ map: ringText("0•1•2•3•-•3•2•1•", 256, 96, 38, "#ffffff"), transparent: true, depthWrite: false })
    );
    steps.position.y = 0.1135;
    exposure.add(steps);
    const flat = (text: string, h: number, x: number, z: number) => {
        const l = label(text, h, BRAND.indigo, 700);
        l.position.set(x, 0.5215, z);
        l.rotation.set(-Math.PI / 2, 0, Math.PI);
        g.add(l);
    };
    flat("REC", 0.036, -0.6, 0.095);
    flat("ON", 0.032, -0.87, 0.08);

    // --- small parts of the front and sides
    [-0.02, -0.17].forEach((y) => g.add(mesh(puck(0.036, 0.024, 0.009), ink, -0.47, y, 0.283)));
    [0.52, 0.552, 0.584].forEach((x) => g.add(mesh(puck(0.0085, 0.003, 0.001), hole, x, 0.36, 0.2795)));
    const model = label("LX-1", 0.075, BRAND.indigo, 700);
    model.position.set(0.72, 0.365, 0.2835);
    g.add(model);
    // covers over the sockets, each with a finger notch
    ([[0.09, 0.23], [-0.18, 0.25]] as [number, number][]).forEach(([y, h]) => g.add(mesh(box(0.02, h, 0.3, 0.009), ink, 0.957, y, -0.02), mesh(box(0.012, 0.03, 0.09, 0.005), steel, 0.966, y - h / 2 + 0.03, -0.02)));
    // quick-release plate
    g.add(mesh(box(0.62, 0.045, 0.42, 0.012), ink, 0.1, -0.545, 0), mesh(box(0.7, 0.02, 0.36, 0.008), steel, 0.1, -0.578, 0));

    // --- small parts of the lens: mount mark, focus switch, distance scale, filter thread, hood notches
    const round = (o: THREE.Object3D, a: number, r: number, z: number) => {
        o.position.set(Math.cos(a) * r, Math.sin(a) * r, z);
        o.rotation.z = a - Math.PI / 2;
        lens.add(o);
    };
    const mark = mesh(new THREE.SphereGeometry(0.02, 18, 12), plastic("#e5483a"));
    mark.scale.y = 0.45;
    round(mark, 2.2, 0.441, 0.11);
    round(mesh(box(0.12, 0.022, 0.07, 0.009), ink), 2.6, 0.444, 0.11);
    round(mesh(box(0.035, 0.022, 0.04, 0.008), steel), 2.55, 0.458, 0.11);
    const metres = drawing(2048, 64, (c) => {
        c.font = "700 44px Inter, system-ui, sans-serif";
        c.textAlign = "center";
        c.textBaseline = "middle";
        ["0.45", "0.6", "0.8", "1", "1.5", "3", "∞", "m"].forEach((t, i) =>
            [0, 1].forEach((k) => {
                c.fillStyle = t === "∞" ? "#3aa524" : BRAND.indigo;
                c.fillText(t, 64 + (i + k * 8) * 128, 34);
            })
        );
    });
    const scale = new THREE.Mesh(new THREE.CylinderGeometry(0.4715, 0.4515, 0.068, 96, 1, true).rotateY(-0.35).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: metres, transparent: true, depthWrite: false }));
    scale.position.z = 0.615;
    lens.add(scale);
    [0.79, 0.799, 0.808].forEach((z) => lens.add(mesh(new THREE.TorusGeometry(0.453 + (z - 0.79) * 0.4, 0.0035, 6, 96), ink, 0, 0, z)));
    [0.5, 2.6, 4.7].forEach((a) => round(mesh(box(0.09, 0.014, 0.022, 0.005), steel), a, 0.505, 0.73));

    if (strap) {
        const hide = leather.clone();
        hide.userData = { ...leather.userData };
        hide.color.set("#8a5a3a");
        hide.side = THREE.DoubleSide;
        g.add(buildStrap(hide));
    }
    pack(g);

    return { root: g, front, lcd };
};
