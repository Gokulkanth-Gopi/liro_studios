import * as THREE from "three";
import { BRAND, box, buildModel, inflate, mesh, plastic } from "../hero-banner/studio/models";

/** One service tile: a small scene and what it looks like at any second of its loop. */
export type Tile = {
    root: THREE.Group;
    /** Length of the loop in seconds. It ends the way it began, so it repeats without a jump. */
    length: number;
    /** Room the story needs from side to side, in scene units. */
    width: number;
    update: (t: number) => void;
};
export type TileName = "marketing" | "branding" | "social" | "content" | "web";

const { clamp, lerp } = THREE.MathUtils;
const TAU = Math.PI * 2;
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a), 0, 1);
const smooth = (t: number, a: number, b: number) => THREE.MathUtils.smootherstep(t, a, b);
/** Up between a and b, down again between c and d. */
const during = (t: number, a: number, b: number, c: number, d: number) => smooth(t, a, b) * (1 - smooth(t, c, d));
/** Arrive with a little overshoot between a and b, leave between c and d. */
const pop = (t: number, a: number, b: number, c: number, d: number) => {
    const p = span(t, a, b) - 1;
    return Math.max(0.0001, (1 + 2.4 * p ** 3 + 1.4 * p ** 2) * (1 - smooth(t, c, d)));
};
/** A quick knock at second `at` that dies away. */
const knock = (t: number, at: number, seconds = 0.5) => (t < at || t > at + seconds ? 0 : Math.sin(span(t, at, at + seconds) * Math.PI) * (1 - span(t, at, at + seconds)));

const tubeEnd = (g: THREE.BufferGeometry, t: number) => {
    const total = g.index?.count ?? 0;
    g.setDrawRange(0, Math.floor((total * clamp(t, 0, 1)) / 6) * 6);
};

const heart = () => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.5);
    s.bezierCurveTo(-0.16, -0.36, -0.56, -0.1, -0.56, 0.2);
    s.bezierCurveTo(-0.56, 0.44, -0.38, 0.54, -0.25, 0.54);
    s.bezierCurveTo(-0.12, 0.54, -0.04, 0.46, 0, 0.36);
    s.bezierCurveTo(0.04, 0.46, 0.12, 0.54, 0.25, 0.54);
    s.bezierCurveTo(0.38, 0.54, 0.56, 0.44, 0.56, 0.2);
    s.bezierCurveTo(0.56, -0.1, 0.16, -0.36, 0, -0.5);
    return inflate(s, 0.1, 0.09, 6);
};

/** Digital marketing: the megaphone calls out twice, and the results climb. */
const marketing = (): Tile => {
    const root = new THREE.Group();
    const horn = buildModel("megaphone");
    const stand = new THREE.Group();
    stand.position.set(-0.42, 0.06, 0);
    stand.add(horn);
    root.add(stand);

    const waves = Array.from({ length: 6 }, (_, i) => {
        const m = mesh(new THREE.TorusGeometry(0.62, 0.035, 14, 64), plastic(i % 2 ? BRAND.sky : BRAND.green, { transparent: true }));
        m.castShadow = false;
        horn.add(m);
        return m;
    });

    const chart = buildModel("chart");
    chart.scale.setScalar(0.72);
    chart.position.set(1.3, -0.42, 0.1);
    chart.rotation.y = -0.32;
    root.add(chart);
    const [base, b1, b2, b3, line, dot, tip] = chart.children as THREE.Mesh[];
    const bars = [b1!, b2!, b3!];
    const heights = bars.map((b) => (b.position.y + 0.7) * 2);

    const LENGTH = 6;
    const shouts = [0.5, 0.85, 1.2, 2.4, 2.75, 3.1];
    return {
        root,
        width: 4.2,
        length: LENGTH,
        update: (t) => {
            const push = shouts.reduce((sum, at) => sum + knock(t, at, 0.4), 0);
            horn.rotation.set(0.1 + Math.sin((t / LENGTH) * TAU) * 0.04, -0.72 + Math.sin((t / LENGTH) * TAU + 1) * 0.07, 0.04);
            horn.scale.setScalar(1 + push * 0.07);
            stand.position.y = 0.06 + Math.sin((t / LENGTH) * TAU) * 0.04;
            waves.forEach((w, i) => {
                const p = span(t, shouts[i]!, shouts[i]! + 1.25);
                w.visible = p > 0 && p < 1;
                w.position.z = 0.8 + p * 1.1;
                w.scale.setScalar(0.75 + p * 0.75);
                (w.material as THREE.Material).opacity = Math.sin(Math.sqrt(p) * Math.PI) * 0.9;
            });
            base!.scale.setScalar(1);
            bars.forEach((b, i) => {
                const h = lerp(0.16, 1, pop(t, 0.9 + i * 0.5, 1.7 + i * 0.5, 5.1, 5.8));
                b.scale.y = h;
                b.position.y = -0.7 + (heights[i]! * h) / 2;
            });
            tubeEnd(line!.geometry, smooth(t, 2.3, 3.4) * (1 - smooth(t, 4.9, 5.4)));
            dot!.scale.setScalar(pop(t, 2.2, 2.5, 5.0, 5.4));
            tip!.scale.setScalar(pop(t, 3.2, 3.6, 4.8, 5.1));
        },
    };
};

/** Branding: the colours fan out, the pencil draws the Liro mark, and the line becomes the logo. */
const branding = (): Tile => {
    const root = new THREE.Group();
    const kit = buildModel("brandkit");
    const [s1, s2, s3, pencil] = kit.children as THREE.Group[];
    const fan = new THREE.Group();
    fan.add(s1!, s2!, s3!);
    fan.position.set(-0.86, 0.04, -0.1);
    fan.scale.setScalar(0.92);
    root.add(fan);

    const mark = new THREE.Group();
    mark.position.set(1.12, 0.06, 0);
    mark.scale.setScalar(0.62);
    root.add(mark);
    const logo = buildModel("logo");
    mark.add(logo);

    // the same mark as two pencil strokes, in the logo's own coordinates
    const K = 2.9 / 653;
    const stroke = (points: [number, number][], color: string) => {
        const curve = new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3((x - 255) * K, (y + 345) * K, 0.1)));
        const m = mesh(new THREE.TubeGeometry(curve, 90, 0.045, 12), plastic(color));
        mark.add(m);
        return { curve, m };
    };
    const stem = stroke([[72, -30], [70, -180], [70, -340], [70, -480], [98, -570], [170, -616], [270, -620], [360, -632], [420, -665]], BRAND.indigo);
    const leaf = stroke([[100, -316], [130, -220], [200, -140], [330, -80], [475, -24], [490, -110], [430, -205], [310, -262], [190, -286], [104, -316]], BRAND.green);
    // hold the pencil by its point
    const hand = new THREE.Group();
    pencil!.position.set(0, 1.04, 0);
    pencil!.rotation.z = 0;
    hand.add(pencil!);
    root.add(hand);

    const at = new THREE.Vector3();
    const rest = new THREE.Vector3(0.2, -0.86, 0.5);
    const LENGTH = 7.5;
    return {
        root,
        width: 4.4,
        length: LENGTH,
        update: (t) => {
            const wave = (t / LENGTH) * TAU;
            const open = lerp(0.12, 1, pop(t, 0.2, 1.3, 6.5, 7.3));
            [s1!, s2!, s3!].forEach((s, i) => (s.rotation.z = lerp(0.06 - i * 0.05, 0.46 - i * 0.42, open)));
            fan.rotation.y = 0.16 + Math.sin(wave) * 0.08;
            root.rotation.y = Math.sin(wave + 0.6) * 0.05;

            const first = smooth(t, 1.1, 2.4);
            const second = smooth(t, 2.7, 4);
            const done = pop(t, 4, 4.6, 6.4, 7);
            const lines = t < 4.12 ? 1 : 0;
            tubeEnd(stem.m.geometry, first);
            tubeEnd(leaf.m.geometry, second);
            stem.m.visible = first > 0 && lines > 0;
            leaf.m.visible = second > 0 && lines > 0;
            logo.visible = t > 4 && done > 0.001;
            logo.scale.setScalar(lerp(0.96, 1, done) * (1 - smooth(t, 6.4, 7)) + 0.0001);
            logo.rotation.y = -0.22 + Math.sin(wave) * 0.12 + Math.sin(smooth(t, 4, 5.4) * Math.PI) * 0.45;

            // rest > stem > lift over to the leaf > leaf > rest
            const p = at.copy(rest);
            const point = new THREE.Vector3();
            const onMark = (c: THREE.Curve<THREE.Vector3>, u: number) => c.getPoint(u, point).multiplyScalar(0.62).add(mark.position);
            if (t < 2.4) p.lerp(onMark(stem.curve, first), smooth(t, 0.5, 1.1));
            else if (t < 2.7) {
                p.copy(onMark(stem.curve, 1)).lerp(onMark(leaf.curve, 0), smooth(t, 2.4, 2.7));
                p.z += Math.sin(span(t, 2.4, 2.7) * Math.PI) * 0.3;
            } else p.copy(onMark(leaf.curve, second)).lerp(rest, smooth(t, 4, 4.7));
            hand.position.copy(p);
            const drawing = during(t, 0.5, 1.1, 4, 4.7);
            hand.rotation.set(0.32 * drawing, 0, lerp(-0.1, -0.55, drawing) + Math.sin(t * 9) * 0.05 * drawing);
            hand.scale.setScalar(0.82);
        },
    };
};

/** Social media: the feed moves on, and every post that lands gets its likes. */
const social = (): Tile => {
    const root = new THREE.Group();
    const phone = buildModel("phone");
    root.add(phone);
    const parts = [...phone.children] as THREE.Mesh[];
    const like = parts[10]!;
    const post = new THREE.Group();
    parts.slice(3, 10).forEach((m) => post.add(m));

    // the feed is cut off at the screen's edges
    const edges = [new THREE.Plane(new THREE.Vector3(0, -1, 0), 0.78), new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.9)];
    const cut = edges.map((e) => e.clone());
    const GAP = 1.66;
    const looks: [string, string, string][] = [[BRAND.green, BRAND.sky, BRAND.blue], [BRAND.blue, BRAND.leaf, BRAND.green], [BRAND.green, BRAND.sky, BRAND.blue]];
    const feed = new THREE.Group();
    looks.forEach(([face, picture, hill], i) => {
        const copy = post.clone();
        copy.children.forEach((c, k) => {
            const m = c as THREE.Mesh;
            const material = (m.material as THREE.MeshPhysicalMaterial).clone();
            if (k === 0) material.color.set(face);
            if (k === 2) material.color.set(picture);
            if (k === 4) material.color.set(hill);
            material.clippingPlanes = cut;
            material.clipShadows = true;
            m.material = material;
        });
        copy.position.y = -i * GAP;
        feed.add(copy);
    });
    phone.add(feed);

    const shape = heart();
    const tones = [BRAND.green, "#ffffff", BRAND.sky, BRAND.green, BRAND.blue];
    const LANDS = [1.5, 4.5];
    const hearts = LANDS.flatMap((land) =>
        tones.map((c, i) => {
            const m = mesh(shape, plastic(c));
            root.add(m);
            return { m, from: land + 0.1 + i * 0.16, side: ((i * 0.37) % 1) - 0.35, size: 0.17 + ((i * 0.61) % 1) * 0.1 };
        })
    );

    const LENGTH = 6;
    return {
        root,
        width: 3.05,
        length: LENGTH,
        update: (t) => {
            const wave = (t / LENGTH) * TAU;
            phone.rotation.set(0.05, -0.42 + Math.sin(wave) * 0.12, 0.03);
            phone.position.y = 0.06 + Math.sin(wave) * 0.04;
            phone.updateWorldMatrix(true, false);
            cut.forEach((c, i) => c.copy(edges[i]!).applyMatrix4(phone.matrixWorld));
            feed.position.y = GAP * (smooth(t, 0.7, LANDS[0]!) + smooth(t, 3.7, LANDS[1]!));
            const thump = LANDS.reduce((sum, at) => sum + knock(t, at, 0.5), 0);
            like.scale.setScalar(1 + thump * 0.42);
            like.rotation.z = -0.12 - thump * 0.25;
            hearts.forEach(({ m, from, side, size }) => {
                const p = span(t, from, from + 1.25);
                m.visible = p > 0 && p < 1;
                m.position.set(0.78 + side * 0.5 + Math.sin(p * 7 + side * 9) * 0.09, -0.45 + p * 1.85, 0.55);
                m.scale.setScalar(size * Math.min(1, p * 6) * (1 - smooth(p, 0.7, 1)) + 0.0001);
                m.rotation.set(0, Math.sin(p * 6 + side * 5) * 0.6, side * 0.6);
            });
        },
    };
};

/** Content production: focus, click, flash, and a finished picture comes out. */
const content = (glow: THREE.Texture): Tile => {
    const root = new THREE.Group();
    const cam = buildModel("camera");
    root.add(cam);
    const parts = cam.children as THREE.Mesh[];
    const [shutter, , , barrel, ring, glass] = parts.slice(3) as [THREE.Mesh, THREE.Mesh, THREE.Mesh, THREE.Mesh, THREE.Mesh, THREE.Mesh];
    const zoom = [barrel, ring, glass].map((m) => ({ m, z: m.position.z }));
    // grip on the focus ring, so you can see it turn
    const grip = new THREE.Group();
    const rib = plastic("#33429a");
    for (let i = 0; i < 20; i++) {
        const a = (i / 20) * TAU;
        const m = mesh(box(0.05, 0.035, 0.17, 0.015), rib, Math.cos(a) * 0.43, Math.sin(a) * 0.43, 0.16);
        m.rotation.z = a;
        grip.add(m);
    }
    barrel.add(grip);

    const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: "#fffbe8", blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false }));
    flash.position.set(-0.58, 0.33, 0.45);
    cam.add(flash);
    const burst = new THREE.PointLight("#fff6da", 0, 5, 1.6);
    burst.position.set(-0.6, 0.45, 1.3);
    cam.add(burst);

    const print = new THREE.Group();
    print.add(mesh(box(0.74, 0.86, 0.05, 0.025), plastic("#ffffff")));
    print.add(mesh(box(0.6, 0.56, 0.04, 0.02), plastic(BRAND.sky), 0, 0.09, 0.02));
    print.add(mesh(new THREE.SphereGeometry(0.075, 24, 16), plastic("#fff3c4"), 0.15, 0.23, 0.04));
    const hill = new THREE.Shape();
    hill.moveTo(-0.29, -0.17);
    hill.bezierCurveTo(-0.2, 0.06, -0.08, 0.1, 0, -0.02);
    hill.bezierCurveTo(0.08, 0.06, 0.2, 0.04, 0.29, -0.17);
    hill.closePath();
    print.add(mesh(inflate(hill, 0.02, 0.015, 4), plastic(BRAND.green), 0, 0, 0.05));
    root.add(print);

    const SHOT = 2;
    const LENGTH = 6;
    return {
        root,
        width: 3.05,
        length: LENGTH,
        update: (t) => {
            const wave = (t / LENGTH) * TAU;
            const kick = knock(t, SHOT, 0.45);
            cam.position.set(-0.12, -0.08 + Math.sin(wave) * 0.03, -kick * 0.1);
            cam.rotation.set(0.1 - kick * 0.07, 0.36 + Math.sin(wave + 0.8) * 0.08, 0);
            const reach = 0.16 * during(t, 0.4, 0.9, 4.6, 5.4) - 0.07 * during(t, 1, 1.3, 1.4, 1.7);
            zoom.forEach(({ m, z }) => (m.position.z = z + reach));
            grip.rotation.z = 1.5 * during(t, 0.4, 0.9, 4.6, 5.4) - 0.7 * during(t, 1, 1.3, 1.4, 1.7);
            shutter.position.y = 0.52 - 0.07 * during(t, SHOT - 0.18, SHOT, SHOT + 0.1, SHOT + 0.3);
            const light = t < SHOT ? 0 : Math.exp(-(t - SHOT) * 7);
            flash.scale.setScalar(0.4 + light * 3.4);
            flash.material.opacity = light;
            burst.intensity = light * 26;
            // up out of the top, then forward to where you can see it
            const out = smooth(t, 2.35, 3.05);
            const show = smooth(t, 2.95, 3.7);
            const leave = smooth(t, 5, 5.7);
            print.visible = out > 0 && leave < 1;
            print.position.set(lerp(-0.12, 0.86, show), lerp(-0.1, 0.72, out) - show * 0.02 + Math.sin(t * 2.2) * 0.02, lerp(-0.12, 0.62, show));
            print.rotation.set(0.05, lerp(0.36, -0.18, show) + (1 - show) * 0.02, lerp(0, -0.16, show));
            print.scale.setScalar(Math.max(0.0001, 0.96 * (1 - leave)));
        },
    };
};

/** Web design: the page builds itself, the visitor clicks, and it pays off. */
const web = (): Tile => {
    const root = new THREE.Group();
    const page = buildModel("browser");
    root.add(page);
    const parts = page.children as THREE.Mesh[];
    const [picture, ball, title, line1, line2, button, cursor] = parts.slice(5) as [THREE.Mesh, THREE.Mesh, THREE.Mesh, THREE.Mesh, THREE.Mesh, THREE.Mesh, THREE.Mesh];
    // text is typed from its left edge
    const typed = [title, line1, line2].map((m) => {
        m.geometry.computeBoundingBox();
        return { m, x: m.position.x, half: m.geometry.boundingBox!.max.x };
    });
    const ripple = mesh(new THREE.TorusGeometry(0.2, 0.022, 12, 48), plastic(BRAND.leaf, { transparent: true }), 0.45, -0.4, 0.2);
    ripple.castShadow = false;
    page.add(ripple);
    const bits = Array.from({ length: 9 }, (_, i) => {
        const m = mesh(i % 2 ? new THREE.SphereGeometry(0.05, 18, 12) : box(0.1, 0.1, 0.1, 0.03), plastic([BRAND.green, BRAND.sky, BRAND.indigo, "#ffffff"][i % 4]!));
        page.add(m);
        return { m, angle: (i / 9) * TAU + 0.3, power: 0.8 + ((i * 0.53) % 1) * 0.5 };
    });

    const CLICK = 3.4;
    const LENGTH = 6.5;
    const OUT = 5.6;
    return {
        root,
        width: 3.05,
        length: LENGTH,
        update: (t) => {
            const wave = (t / LENGTH) * TAU;
            page.rotation.set(0.05, 0.2 + Math.sin(wave) * 0.1, 0);
            page.position.set(-0.06, 0.2 + Math.sin(wave) * 0.04, 0);
            picture.scale.setScalar(pop(t, 0.3, 0.9, OUT, OUT + 0.5));
            typed.forEach(({ m, x, half }, i) => {
                const w = Math.max(0.0001, smooth(t, 0.8 + i * 0.35, 1.3 + i * 0.35) * (1 - smooth(t, OUT, OUT + 0.4)));
                m.scale.x = w;
                m.position.x = x - half * (1 - w);
                m.visible = w > 0.01;
            });
            const press = during(t, CLICK - 0.08, CLICK, CLICK + 0.08, CLICK + 0.3);
            button.scale.setScalar(pop(t, 1.9, 2.4, OUT, OUT + 0.5));
            button.position.z = 0.11 - press * 0.05;
            // the ball drops in, and jumps for joy after the click
            ball.scale.setScalar(pop(t, 0.7, 1.2, OUT, OUT + 0.4));
            ball.position.y = -0.08 + Math.abs(Math.sin(span(t, CLICK + 0.1, CLICK + 1.7) * Math.PI * 3)) * 0.2 * (1 - span(t, CLICK + 0.1, CLICK + 1.7));
            const near = smooth(t, 2.3, 3.15) * (1 - smooth(t, 4.7, 5.6));
            cursor.position.set(lerp(0.72, 0.42, near), lerp(-0.42, -0.36, near) + Math.sin(near * Math.PI) * 0.1, 0.42 - press * 0.12);
            cursor.scale.setScalar(0.7 * (1 - press * 0.12));
            const r = span(t, CLICK, CLICK + 0.7);
            ripple.visible = r > 0 && r < 1;
            ripple.scale.setScalar(0.6 + r * 2);
            (ripple.material as THREE.Material).opacity = 1 - r;
            bits.forEach(({ m, angle, power }) => {
                const p = span(t, CLICK, CLICK + 1.2);
                m.visible = p > 0 && p < 1;
                const far = power * (1 - (1 - p) ** 3);
                m.position.set(0.4 + Math.cos(angle) * far, -0.36 + Math.sin(angle) * far * 0.8 - p * p * 0.35, 0.35 + p * 0.3);
                m.rotation.set(p * 5, p * 4, 0);
                m.scale.setScalar(1 - smooth(p, 0.55, 1) + 0.0001);
            });
        },
    };
};

export const buildTile = (name: TileName, glow: THREE.Texture): Tile => ({ marketing, branding, social, content, web })[name](glow);
