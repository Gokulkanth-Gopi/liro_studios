import * as THREE from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { LCD, buildProCamera } from "./camera";
import { drawing, label } from "./draw";
import { BRAND, type ModelName, box, buildModel, cursorShape, inflate, mesh, plastic, puck } from "./models";
import { photoMaterial } from "./photo";
import { finish } from "./surface";

const { clamp, lerp } = THREE.MathUtils;
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a), 0, 1);
const smooth = (t: number) => t * t * (3 - 2 * t);
const outBack = (t: number) => 1 + 2.1 * (t - 1) ** 3 + 1.1 * (t - 1) ** 2;
const noise = (i: number, k: number) => {
    const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
    return s - Math.floor(s);
};

/** The camera is this much bigger here than its own units; its screen is centred on the origin. */
const CAM_SCALE = 2.2;
export const SCREEN = { w: LCD.w * CAM_SCALE, h: LCD.h * CAM_SCALE };
export const CAMERA_CENTRE = new THREE.Vector3(LCD.at.x * CAM_SCALE, -LCD.at.y * CAM_SCALE, LCD.at.z * CAM_SCALE);

/** When things happen, in overall scroll progress. */
const T = {
    lift: [0.622, 0.69],
    cameraOut: [0.632, 0.69],
    panelsIn: [0.648, 0.7],
    wheel: [0.705, 0.745],
    wipe: [0.75, 0.8],
    fly: [0.822, 0.885],
    solid: [0.868, 0.892],
    extras: [0.885, 0.94],
} as const;
const at = (p: number, k: keyof typeof T) => span(p, T[k][0], T[k][1]);

const PHOTO = { x: -0.35, y: 0.24, z: 1.36, w: 3, h: 2 };

type Panel = { node: THREE.Group; home: THREE.Vector3; from: THREE.Vector3; size: [number, number] };

/** Hue wheel, painted once. */
const wheelTexture = () =>
    drawing(256, 256, (c) => {
        const hue = c.createConicGradient(0, 128, 128);
        for (let i = 0; i <= 12; i++) hue.addColorStop(i / 12, `hsl(${i * 30} 85% 58%)`);
        c.fillStyle = hue;
        c.fillRect(0, 0, 256, 256);
        const white = c.createRadialGradient(128, 128, 0, 128, 128, 126);
        white.addColorStop(0, "rgba(255,255,255,1)");
        white.addColorStop(1, "rgba(255,255,255,0)");
        c.fillStyle = white;
        c.fillRect(0, 0, 256, 256);
    });

/**
 * Everything after the lens: the camera's back, the edit lab its photo opens into,
 * and the logo that the edit breaks up and re-forms as.
 */
export const buildStory = (photo: THREE.Texture, small: boolean) => {
    const root = new THREE.Group();

    /* ------------------------------------------------ the camera's back */
    const raw = photoMaterial(photo);
    const pro = buildProCamera(raw);
    const cam = new THREE.Group();
    pro.root.scale.setScalar(CAM_SCALE);
    pro.root.rotation.y = Math.PI;
    cam.add(pro.root);
    root.add(cam);

    // viewfinder marks over the picture
    const hud = new THREE.Group();
    const hudParts: THREE.MeshBasicMaterial[] = [];
    const say = (text: string, h: number, x: number, y: number, color = "#ffffff") => {
        const l = label(text, h, color);
        l.position.set(x, y, 0);
        hudParts.push(l.material);
        hud.add(l);
    };
    const strip = new THREE.MeshBasicMaterial({ color: "#0c1133", transparent: true, depthWrite: false });
    [-0.62, 0.62].forEach((y) => {
        const b = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN.w, 0.21), strip);
        b.position.set(0, y, -0.004);
        hud.add(b);
    });
    say("1/250   F2.8   ISO 100", 0.085, -0.42, -0.62);
    say("50 mm", 0.085, 0.83, -0.62);
    say("RAW", 0.085, -0.92, 0.62);
    const line = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, depthWrite: false });
    const focus = new THREE.MeshBasicMaterial({ color: BRAND.leaf, transparent: true, depthWrite: false });
    hudParts.push(line, focus);
    const bar = (w: number, h: number, x: number, y: number, m: THREE.Material) => {
        const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
        b.position.set(x, y, 0);
        hud.add(b);
    };
    [-1, 1].forEach((sx) =>
        [-1, 1].forEach((sy) => {
            bar(0.16, 0.014, sx * 0.3 - sx * 0.08 - 0.05, sy * 0.28 + 0.02, focus);
            bar(0.014, 0.14, sx * 0.3 - 0.05, sy * 0.28 - sy * 0.07 + 0.02, focus);
        })
    );
    bar(0.2, 0.1, 0.9, 0.62, line);
    bar(0.02, 0.05, 1.015, 0.62, line);
    const rec = new THREE.Mesh(new THREE.CircleGeometry(0.035, 24), new THREE.MeshBasicMaterial({ color: "#ff5a4f", transparent: true, depthWrite: false }));
    rec.position.set(-0.72, 0.62, 0);
    hudParts.push(rec.material);
    hud.add(rec);
    hud.children.forEach((c) => (c.renderOrder = (c as THREE.Mesh).material === strip ? 1 : 2));
    hud.position.z = 0.014;
    root.add(hud);

    /* --------------------------------------------------------- edit lab */
    const shell = finish(plastic("#ffffff", { roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.3 }), "powder", { scale: 1.6, relief: 0.1, tint: 0.5 });
    const inset = finish(plastic("#ffffff", { roughness: 0.6, clearcoat: 0.15 }), "powder", { scale: 1.6, relief: 0.1 });
    const knobMat = plastic(BRAND.white);
    const words: THREE.MeshBasicMaterial[] = [];
    const title = (text: string, h: number, x: number, y: number, z: number) => {
        const l = label(text, h);
        l.geometry.translate((l.geometry as THREE.PlaneGeometry).parameters.width / 2, 0, 0);
        l.position.set(x, y, z);
        words.push(l.material);
        return l;
    };
    const panels: Panel[] = [];
    const panel = (w: number, h: number, home: [number, number, number], from: [number, number, number]) => {
        const node = new THREE.Group();
        node.add(mesh(box(w, h, 0.12, 0.06), shell));
        root.add(node);
        panels.push({ node, home: new THREE.Vector3(...home), from: new THREE.Vector3(...from), size: [w, h] });
        return node;
    };

    const main = panel(3.34, 2.66, [PHOTO.x, 0.36, 1.2], [0, -0.5, -2.4]);
    main.add(mesh(box(3.34, 0.32, 0.15, 0.06), plastic(BRAND.indigo), 0, 1.17, 0.005));
    [BRAND.green, BRAND.sky, "#ffffff"].forEach((c, i) => main.add(mesh(new THREE.SphereGeometry(0.052, 24, 16), plastic(c), -1.5 + i * 0.16, 1.17, 0.09)));
    const file = label("product-shoot.liro", 0.12, "#dfe6ff");
    file.position.set(0.1, 1.17, 0.085);
    main.add(file);
    main.add(mesh(box(3.08, 2.08, 0.06, 0.03), inset, 0, PHOTO.y - 0.36, 0.05));

    const tools = panel(0.46, 2.3, [-2.38, 0.36, 1.5], [-1.6, 0.3, 1.6]);
    [BRAND.blue, BRAND.white, BRAND.white, BRAND.white, BRAND.white].forEach((c, i) => tools.add(mesh(box(0.32, 0.32, 0.08, 0.06), plastic(c), 0, 0.86 - i * 0.43, 0.07)));
    const ink = plastic(BRAND.ink);
    const toolCursor = mesh(inflate(cursorShape(), 0.04, 0.03, 4), plastic("#ffffff"), -0.055, 0.945, 0.14);
    toolCursor.scale.setScalar(0.16);
    const crop = [mesh(box(0.17, 0.025, 0.03, 0.01), ink, 0.015, 0.36, 0.125), mesh(box(0.025, 0.17, 0.03, 0.01), ink, -0.05, 0.43, 0.125), mesh(box(0.17, 0.025, 0.03, 0.01), ink, -0.015, 0.5, 0.125), mesh(box(0.025, 0.17, 0.03, 0.01), ink, 0.05, 0.43, 0.125)];
    const drop = mesh(new THREE.SphereGeometry(0.062, 24, 18), plastic(BRAND.sky), 0, -0.02, 0.14);
    const dropTip = mesh(new THREE.ConeGeometry(0.055, 0.11, 24), plastic(BRAND.sky), 0, 0.055, 0.14);
    const text = label("T", 0.24, BRAND.ink, 800);
    text.position.set(0, -0.43, 0.116);
    const wand = mesh(box(0.2, 0.035, 0.035, 0.015), ink, -0.01, -0.87, 0.13);
    wand.rotation.z = 0.8;
    tools.add(toolCursor, ...crop, drop, dropTip, text, wand, mesh(new THREE.SphereGeometry(0.036, 18, 12), plastic(BRAND.green), 0.07, -0.79, 0.135));

    const colour = panel(1.42, 1.72, [1.98, 0.92, 1.6], [1.8, 0.8, 1.9]);
    colour.add(title("Colour", 0.17, -0.58, 0.68, 0.064));
    colour.add(mesh(new THREE.TorusGeometry(0.52, 0.045, 18, 80), knobMat, 0, -0.12, 0.07));
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.5, 64), new THREE.MeshStandardMaterial({ map: wheelTexture(), roughness: 0.5 }));
    disc.position.set(0, -0.12, 0.068);
    const pick = mesh(new THREE.TorusGeometry(0.06, 0.02, 12, 32), knobMat, 0, 0, 0.1);
    colour.add(disc, pick);

    const light = panel(1.42, 1.36, [1.98, -0.76, 1.78], [2, -0.7, 2.2]);
    light.add(title("Light", 0.17, -0.58, 0.5, 0.064));
    const sliders = ([[0.2, 0.3, 0.72, BRAND.green], [-0.1, 0.62, 0.4, BRAND.blue], [-0.4, 0.2, 0.84, BRAND.sky]] as [number, number, number, string][]).map(([y, a, b, c]) => {
        const track = mesh(box(1.12, 0.07, 0.05, 0.025), inset, 0, y, 0.07);
        const amount = mesh(box(1, 0.074, 0.06, 0.025), plastic(c), 0, y, 0.073);
        const knob = mesh(new THREE.SphereGeometry(0.09, 28, 20), knobMat, 0, y, 0.1);
        light.add(track, amount, knob);
        return { a, b, amount, knob };
    });

    const time = panel(4.36, 0.98, [-0.36, -1.56, 1.72], [-0.6, -1.4, 2]);
    ([
        [0.27, [[0, 0.9, BRAND.blue], [0.95, 1.3, BRAND.indigo], [2.3, 0.8, BRAND.sky]]],
        [0.03, [[0.25, 1.4, BRAND.green], [1.7, 1.7, BRAND.leaf]]],
    ] as [number, [number, number, string][]][]).forEach(([y, clips]) =>
        clips.forEach(([x, w, c]) => time.add(mesh(box(w, 0.19, 0.09, 0.04), plastic(c), -1.95 + x + w / 2, y, 0.075)))
    );
    // sound wave
    const WAVE = 64;
    const wave = new THREE.InstancedMesh(box(0.028, 1, 0.04, 0.012), plastic(BRAND.blue), WAVE);
    const o = new THREE.Object3D();
    for (let i = 0; i < WAVE; i++) {
        o.position.set(-1.93 + i * 0.0605, -0.26, 0.075);
        o.scale.set(1, 0.05 + 0.2 * Math.abs(Math.sin(i * 0.55) * Math.sin(i * 0.13 + 0.4)) + noise(i, 1) * 0.05, 1);
        o.updateMatrix();
        wave.setMatrixAt(i, o.matrix);
    }
    const head = new THREE.Group();
    head.add(mesh(box(0.03, 0.86, 0.05, 0.012), knobMat, 0, 0, 0.14), mesh(box(0.13, 0.12, 0.09, 0.03), plastic(BRAND.green), 0, 0.43, 0.14));
    time.add(wave, head);

    // the photo itself, its wipe handle, and the pointer
    const edited = photoMaterial(photo);
    const picture = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), edited);
    root.add(picture);
    const wipe = new THREE.Group();
    wipe.add(mesh(box(0.028, PHOTO.h, 0.03, 0.01), knobMat), mesh(puck(0.13, 0.07, 0.03), knobMat, 0, 0, 0), mesh(puck(0.07, 0.03, 0.01), plastic(BRAND.green), 0, 0, 0.06));
    root.add(wipe);
    const pointer = mesh(inflate(cursorShape(), 0.1, 0.05, 8), plastic(BRAND.blue));
    root.add(pointer);

    /* ------------------------------------------------------------- logo */
    const logo = buildModel("logo");
    logo.position.set(0, 0.5, 0);
    root.add(logo);
    const stand = new THREE.Group();
    stand.add(
        mesh(puck(1.75, 0.3, 0.08).rotateX(-Math.PI / 2), shell, 0, -1.6, 0),
        mesh(puck(1.35, 0.22, 0.06).rotateX(-Math.PI / 2), plastic(BRAND.indigo), 0, -1.3, 0),
        mesh(new THREE.TorusGeometry(1.36, 0.03, 12, 120).rotateX(Math.PI / 2), plastic(BRAND.green, { emissive: new THREE.Color(BRAND.green), emissiveIntensity: 0.4 }), 0, -1.29, 0)
    );
    root.add(stand);
    const extras = ([
        ["megaphone", -2.15, 1.35, -0.3, 0.52, 0.75],
        ["phone", 2.15, 1.15, -0.2, 0.5, -0.4],
        ["browser", -2.2, -0.55, 0.5, 0.5, 0.42],
        ["chart", 2.2, -0.75, 0.5, 0.5, -0.38],
        ["brandkit", 1.45, 2.35, -0.9, 0.36, -0.2],
        ["camera", -1.35, 2.45, -0.9, 0.42, 0.35],
    ] as [ModelName, number, number, number, number, number][]).map(([name, x, y, z, scale, turn]) => {
        const node = buildModel(name);
        node.position.set(x, y, z);
        root.add(node);
        return { node, y, scale, turn };
    });

    // Beads: leave the edit lab's panels, arrive on the surface of the logo
    const COUNT = small ? 800 : 1700;
    const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 12, 9), new THREE.MeshStandardMaterial({ roughness: 0.28 }), COUNT);
    beads.castShadow = true;
    beads.frustumCulled = false;
    const starts: THREE.Vector3[] = [];
    const ends: THREE.Vector3[] = [];
    {
        logo.updateMatrixWorld(true);
        const parts: THREE.Mesh[] = [];
        logo.traverse((n) => (n as THREE.Mesh).isMesh && parts.push(n as THREE.Mesh));
        const pick3 = parts.map((m) => {
            const map = (m.material as THREE.MeshPhysicalMaterial).map!.image as HTMLCanvasElement;
            const { width, height } = map;
            return { m, sampler: new MeshSurfaceSampler(m).build(), width, height, px: map.getContext("2d")!.getImageData(0, 0, width, height).data };
        });
        const uv = new THREE.Vector2();
        const color = new THREE.Color();
        const sheets = [...panels];
        const area = sheets.reduce((a, s) => a + s.size[0] * s.size[1], 0);
        for (let i = 0; i < COUNT; i++) {
            const src = pick3[noise(i, 2) < 0.6 ? 0 : 1]!;
            const end = new THREE.Vector3();
            src.sampler.sample(end, undefined, undefined, uv);
            end.applyMatrix4(src.m.matrixWorld);
            ends.push(end);
            const k = (Math.min(src.height - 1, Math.max(0, Math.floor((1 - uv.y) * src.height))) * src.width + Math.min(src.width - 1, Math.max(0, Math.floor(uv.x * src.width)))) * 4;
            color.setRGB(src.px[k]! / 255, src.px[k + 1]! / 255, src.px[k + 2]! / 255, THREE.SRGBColorSpace);
            beads.setColorAt(i, color);
            let r = noise(i, 3) * area;
            let s = 0;
            while (s < sheets.length - 1 && r > sheets[s]!.size[0] * sheets[s]!.size[1]) r -= sheets[s]!.size[0] * sheets[s++]!.size[1];
            const { home, size } = sheets[s]!;
            starts.push(new THREE.Vector3(home.x + (noise(i, 4) - 0.5) * size[0], home.y + (noise(i, 5) - 0.5) * size[1], home.z + 0.1));
        }
    }
    root.add(beads);

    const wheelAt = (t: number) => new THREE.Vector2(lerp(0.3, -0.14, t), -0.12 + lerp(-0.24, 0.16, t) + Math.sin(t * Math.PI) * 0.12);

    const update = (p: number, clock: number) => {
        // camera back
        const out = smooth(at(p, "cameraOut"));
        cam.visible = out < 1;
        cam.position.copy(CAMERA_CENTRE);
        cam.position.y -= out * 6.5;
        cam.position.z -= out * 2.5;
        cam.rotation.set(out * 0.9, 0, out * -0.25);
        const marks = span(p, 0.497, 0.515) * (1 - span(p, 0.608, 0.622));
        hud.visible = marks > 0;
        hudParts.forEach((m) => (m.opacity = marks));
        strip.opacity = marks * 0.62;
        rec.material.opacity = marks * (Math.sin(clock * 5) > 0 ? 1 : 0.25);

        // the photo comes off the screen and settles into the edit window
        const e = smooth(at(p, "lift"));
        const gone = smooth(span(p, 0.822, 0.85));
        picture.visible = p > 0.6 && gone < 1;
        picture.position.set(lerp(0, PHOTO.x, e), lerp(0, PHOTO.y, e), lerp(0.006, PHOTO.z, e) + Math.sin(e * Math.PI) * 1.1);
        picture.rotation.set(Math.sin(e * Math.PI) * -0.14, Math.sin(e * Math.PI) * 0.32, 0);
        picture.scale.set(lerp(SCREEN.w, PHOTO.w, e) * (1 - gone), lerp(SCREEN.h, PHOTO.h, e) * (1 - gone), 1);

        panels.forEach(({ node, home, from }, i) => {
            const a = outBack(span(at(p, "panelsIn"), i * 0.12, i * 0.12 + 0.5));
            const b = smooth(span(p, 0.822 + i * 0.003, 0.846 + i * 0.003));
            node.visible = at(p, "panelsIn") > i * 0.12 && b < 1;
            node.position.copy(home).addScaledVector(from, 1 - a);
            node.position.y += i ? Math.sin(clock * 0.8 + i * 1.7) * 0.018 : 0;
            node.rotation.y = (1 - a) * 0.9 * Math.sign(home.x || 1);
            node.scale.setScalar(Math.max(0.001, a * (1 - b)));
        });

        // the edit: colour first, then wipe the finished grade across
        const w = smooth(at(p, "wheel"));
        const v = smooth(at(p, "wipe"));
        const spot = wheelAt(w);
        pick.position.set(spot.x, spot.y, 0.1);
        sliders.forEach(({ a, b, amount, knob }) => {
            const s = lerp(a, b, w);
            amount.scale.x = s * 1.12;
            amount.position.x = -0.56 + s * 0.56;
            knob.position.x = -0.56 + s * 1.12;
        });
        head.position.x = lerp(-1.75, 1.6, span(p, 0.7, 0.822));
        edited.uniforms.split!.value = p >= T.wipe[1] ? 1.01 : v;
        wipe.visible = v > 0 && v < 1;
        const edgeX = PHOTO.x + (v - 0.5) * PHOTO.w;
        wipe.position.set(edgeX, PHOTO.y, PHOTO.z + 0.02);

        const show = span(p, 0.69, 0.702) * (1 - span(p, 0.808, 0.82));
        const reach = smooth(span(p, 0.692, 0.706));
        const cross = smooth(span(p, 0.7445, 0.752));
        const wx = 1.98 + spot.x;
        const wy = 0.92 + spot.y;
        pointer.visible = show > 0;
        pointer.position.set(
            lerp(lerp(1.2, wx, reach), edgeX, cross),
            lerp(lerp(-1.9, wy, reach), PHOTO.y, cross),
            lerp(1.86, PHOTO.z + 0.22, cross) + Math.sin(cross * Math.PI) * 0.5
        );
        pointer.scale.setScalar(0.42 * Math.max(0.001, show));

        // beads
        const fly = at(p, "fly");
        const solid = smooth(at(p, "solid"));
        beads.visible = fly > 0 && solid < 1;
        if (beads.visible) {
            for (let i = 0; i < COUNT; i++) {
                const d = noise(i, 6) * 0.38;
                const t = smooth(span(fly, d, d + 0.62));
                const arc = Math.sin(t * Math.PI);
                const a = noise(i, 7) * Math.PI * 2 + t * 2.4;
                o.position.lerpVectors(starts[i]!, ends[i]!, t);
                o.position.x += Math.cos(a) * arc * (0.5 + noise(i, 8));
                o.position.y += Math.sin(a) * arc * (0.4 + noise(i, 9) * 0.8);
                o.position.z += arc * (0.3 + noise(i, 10) * 1.6);
                o.scale.setScalar(Math.max(0.001, span(fly, 0, 0.12) * (0.65 + noise(i, 11) * 0.7) * (1 - solid)));
                o.rotation.set(0, 0, 0);
                o.updateMatrix();
                beads.setMatrixAt(i, o.matrix);
            }
            beads.instanceMatrix.needsUpdate = true;
        }
        logo.visible = solid > 0;
        logo.scale.set(1, 1, Math.max(0.02, solid));

        const rise = outBack(span(p, 0.845, 0.875));
        stand.visible = p > 0.845;
        stand.position.y = (1 - rise) * -3;
        stand.scale.setScalar(Math.max(0.001, rise));
        extras.forEach(({ node, y, scale, turn }, i) => {
            const t = span(at(p, "extras"), i * 0.11, i * 0.11 + 0.45);
            node.visible = t > 0;
            node.scale.setScalar(Math.max(0.001, outBack(t) * scale));
            node.position.y = y + Math.sin(clock * 0.9 + i * 1.3) * 0.05;
            node.rotation.set(0.08, turn + Math.sin(clock * 0.5 + i) * 0.12 + (1 - t) * 1.6, 0);
        });
    };

    const setNight = (n: number) => {
        shell.color.set("#fafbff").lerp(new THREE.Color("#2b3680"), n);
        inset.color.set("#d3dcf4").lerp(new THREE.Color("#161d52"), n);
        words.forEach((m) => m.color.set(BRAND.ink).lerp(new THREE.Color("#ffffff"), n));
    };

    // Still groups for the light bake, each posed as it ends up on screen
    panels.forEach(({ node, home }) => node.position.copy(home));
    const still: THREE.Object3D[][] = [[pro.root], panels.map((q) => q.node), [stand, logo], ...extras.map((e) => [e.node])];

    return { root, update, setNight, still };
};
