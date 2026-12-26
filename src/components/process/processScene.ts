import * as THREE from "three";
import { BRAND, box, mesh } from "../hero-banner/studio/models";
import { label } from "../hero-banner/studio/draw";
import { softSpot } from "../hero-banner/studio/room";
import { type Beam, createPost } from "../hero-banner/studio/post";
import { aimSun, createStudio, disposeTree, sun } from "../hero-banner/studio/studio";
import { softShadow } from "../hero-banner/studio/shadow";
import { createSurfaces, finish } from "../hero-banner/studio/surface";
import { contacts, design, launch, LAUNCH, pop, research, roadmap, smooth, type Stage } from "./processModels";

export type ProcessScene = {
    setVisible: (visible: boolean) => void;
    setDark: (dark: boolean) => void;
    dispose: () => void;
};

type Options = {
    dark: boolean;
    /** Begin with everything standing, to follow on from the still picture. */
    complete: boolean;
    /** How many steps have been reached, every time that changes. */
    onStep: (reached: number) => void;
    onReady: () => void;
};

const FOV = 22;
const GAP = 2.06;
const HEIGHTS = [0.72, 1.08, 1.44, 1.8];
const SCALE = 1.2;
const TONES = [BRAND.indigo, BRAND.blue, BRAND.sky, BRAND.green];
/** When each step begins, in seconds. */
const STARTS = [1.1, 5.3, 9.4, 13.5];
/** Step 4 is built: step back and show the whole road, just before the rocket goes. */
const GATHER = STARTS[3]! + 2;
const RESET = STARTS[3]! + LAUNCH.land + 1.3;
const LENGTH = RESET + 1.5;
const { lerp } = THREE.MathUtils;

/** The pipe that carries the project from step to step. Its colour is its own light. */
const pipeMaterial = (glow: { value: number }) => {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3 });
    m.onBeforeCompile = (shader) => {
        shader.uniforms.glow = glow;
        shader.fragmentShader = shader.fragmentShader
            .replace("#include <common>", "#include <common>\nuniform float glow;")
            .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += vColor.rgb * glow;");
    };
    return m;
};

/**
 * "Our process" as one looping 3D story. Research, roadmap, design and launch each get the
 * stage to themselves, large, and the camera follows the light in the pipe to the next one.
 * At the end all four stand together and the rocket flies over them.
 * The canvas is transparent: everything stands on the page itself.
 */
export const createProcessScene = async (canvas: HTMLCanvasElement, options: Options): Promise<ProcessScene> => {
    const { renderer, scene, dispose } = createStudio(canvas, false); // post.ts smooths the edges
    const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 80);

    const small = canvas.clientWidth < 500;
    const surfaces = createSurfaces(renderer, small, 0.9);
    const key = sun("#fff6ea", small ? 1024 : 2048);
    key.position.set(-4.4, 9.5, 6);
    aimSun(key, 5.6, 0.075);
    const sky = new THREE.HemisphereLight("#f4f8ff", "#c3cff2", 1);
    const coolRim = new THREE.PointLight("#2f7dff", 0, 14, 1.4);
    coolRim.position.set(-5.4, 3, 2.6);
    const greenRim = new THREE.PointLight("#5cff3a", 0, 14, 1.4);
    greenRim.position.set(5.6, 4.6, 2.4);
    scene.add(key, key.target, sky, coolRim, greenRim);
    // glow, colour grade and, on the dark page, a stage light on the step being shown
    const post = createPost(renderer, small, key);
    const beam: Beam = { at: new THREE.Vector3(), to: new THREE.Vector3(), color: "#9cc8ff", power: 0.55, reach: 7.5, spread: 0.95, from: 3 };

    const world = new THREE.Group();
    scene.add(world);

    const spot = softSpot();
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), new THREE.ShadowMaterial({ color: "#1c2a6e", opacity: 0.2 }));
    floor.material.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace("#include <shadowmap_pars_fragment>", softShadow(small));
    };
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    world.add(floor);

    // oak plinths, each with a felt mat in the colour of its step
    const stand = finish(new THREE.MeshPhysicalMaterial({ roughness: 0.55, clearcoat: 0.3 }), "wood", { scale: 0.95, tint: 0.62, relief: 0.14, vary: true });
    const contact = contacts(spot);
    const smokeTint = new THREE.Color();
    const stages: Stage[] = [research(contact), roadmap(contact), design(contact), launch(contact, spot, smokeTint)];
    const pads = stages.map((stage, i) => {
        const x = (i - 1.5) * GAP;
        const top = HEIGHTS[i]!;
        const block = mesh(box(1.94, top, 1.9, 0.045), stand, x, top / 2, 0);
        const shade = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 3), new THREE.MeshBasicMaterial({ map: spot, transparent: true, depthWrite: false }));
        shade.rotation.x = -Math.PI / 2;
        shade.position.set(x, 0.004 + i * 0.001, 0.12);
        const pad = mesh(box(1.66, 0.034, 1.62, 0.012), finish(new THREE.MeshStandardMaterial({ roughness: 0.96 }), "weave", { scale: 1.5, relief: 0.9 }), x, top + 0.012, 0);
        const number = label(`0${i + 1}`, 0.34, "#ffffff", 700);
        number.position.set(x + 0.5, 0, 0.957);
        world.add(block, shade, pad, number, stage.root);
        return { x, top, block, shade, pad, number, tint: pad.material as THREE.MeshStandardMaterial };
    });

    // pipe along the fronts: level across each platform, climbing between them
    const line: THREE.Vector3[] = [];
    HEIGHTS.forEach((h, i) => {
        const x = (i - 1.5) * GAP;
        line.push(new THREE.Vector3(x - (i ? 0.52 : 0.86), h - 0.2, 1.0), new THREE.Vector3(x + (i < 3 ? 0.5 : 0.86), h - 0.18, 1.0));
    });
    const curve = new THREE.CatmullRomCurve3(line, false, "catmullrom", 0.5);
    const PIECES = 260;
    const SIDES = 16;
    const tube = new THREE.TubeGeometry(curve, PIECES, 0.05, SIDES);
    const colors = new Float32Array(tube.attributes.position!.count * 3);
    const [c1, c2, c3] = ["#3456e0", "#27b4ee", "#5fd93a"].map((c) => new THREE.Color(c)) as [THREE.Color, THREE.Color, THREE.Color];
    const mix = new THREE.Color();
    const colorAt = (u: number) => (u < 0.5 ? mix.copy(c1).lerp(c2, u * 2) : mix.copy(c2).lerp(c3, u * 2 - 1));
    for (let k = 0; k <= PIECES; k++) {
        colorAt(k / PIECES);
        for (let s = 0; s <= SIDES; s++) mix.toArray(colors, (k * (SIDES + 1) + s) * 3);
    }
    tube.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const glow = { value: 0.25 };
    const pipe = mesh(tube, pipeMaterial(glow));
    pipe.castShadow = false;
    // never rewired by the surfaces: it has a shader of its own
    pipe.material.userData.wired = true;
    const clear = new THREE.MeshPhysicalMaterial({ color: "#dcebf5", roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.32, depthWrite: false });
    const sleeve = new THREE.TubeGeometry(curve, PIECES, 0.08, SIDES * 2);
    const chrome = new THREE.MeshStandardMaterial({ color: "#eceef1", roughness: 0.13, metalness: 1, envMapIntensity: 2 });
    const head = new THREE.Group();
    const bead = mesh(new THREE.SphereGeometry(0.085, 32, 24), new THREE.MeshStandardMaterial({ roughness: 0.2 }));
    const drop = mesh(new THREE.SphereGeometry(0.125, 48, 32), clear);
    drop.castShadow = false;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: spot, transparent: true, depthWrite: false, depthTest: false }));
    halo.scale.setScalar(0.95);
    head.add(bead, drop, halo);
    world.add(pipe, mesh(sleeve, clear), head);

    const cap = mesh(new THREE.SphereGeometry(0.098, 40, 28), chrome);
    world.add(cap);

    // where on the pipe each step sits, and where its platform begins
    const nearest = (x: number) => {
        let best = 0;
        for (let k = 0; k <= PIECES; k++) if (Math.abs(curve.getPointAt(k / PIECES).x - x) < Math.abs(curve.getPointAt(best).x - x)) best = k / PIECES;
        return best;
    };
    const places = STARTS.map((_, i) => nearest((i - 1.5) * GAP));
    const edges = STARTS.map((_, i) => nearest((i - 1.5) * GAP - 0.86));
    const TRAVEL = 1;
    const filled = (t: number) => {
        let u = places[0]! * smooth(t, 0.4, STARTS[0]!);
        for (let i = 1; i < 4; i++) u = lerp(u, places[i]!, smooth(t, STARTS[i]! - TRAVEL, STARTS[i]!));
        return lerp(u, 1, smooth(t, STARTS[3]! + LAUNCH.fire - 0.6, STARTS[3]! + LAUNCH.go));
    };

    /** The pipe lets go of a step once the story has moved on, and is whole again at the end. */
    const released = (t: number) => {
        let u = 0;
        for (let i = 1; i < 4; i++) u = lerp(u, edges[i]!, smooth(t, STARTS[i]! - 0.7, STARTS[i]! + 0.1));
        return lerp(lerp(u, 0, smooth(t, GATHER, GATHER + 1.1)), 1, smooth(t, RESET, RESET + 1.1));
    };

    let night = options.dark;
    // dyed wool is never as bright as paint
    const tones = TONES.map((c) => new THREE.Color(c).lerp(new THREE.Color("#6f7480"), 0.2));
    const plain = new THREE.Color();
    const white = new THREE.Color("#ffffff");
    const ink = new THREE.Color("#1c2a6e");
    const applyTheme = () => {
        key.intensity = night ? 2 : 3.7;
        key.color.set(night ? "#dfe6ff" : "#fff6ea");
        sky.intensity = night ? 0.3 : 0.32;
        scene.environmentIntensity = night ? 0.36 : 0.5;
        coolRim.intensity = night ? 9 : 0;
        greenRim.intensity = night ? 7 : 0;
        stand.color.set(night ? "#6b5a4e" : "#e4cdac");
        plain.set(night ? "#5a5f6c" : "#dcdcd8");
        floor.material.color.set(night ? "#000000" : "#1c2a6e");
        floor.material.opacity = night ? 0.55 : 0.3;
        smokeTint.set(night ? "#a9b4cc" : "#d3d8e2");
        glow.value = night ? 0.6 : 0.28;
        halo.material.opacity = night ? 0.7 : 0.16;
    };

    // Where the camera looks and how much it takes in: one step at a time, then all of them.
    const target = new THREE.Vector3();
    const spotlit = HEIGHTS.map((h, i) => ({ x: (i - 1.5) * GAP, y: h / 2 + 0.56, tall: h + 2.45, wide: 3 }));
    const whole = { x: 0.04, y: 1.72, tall: 5.6, wide: 9 };
    let distance = 20;
    let turn = 0;
    const frame = (t: number) => {
        const far = (v: { tall: number; wide: number }) => Math.max(v.tall, v.wide / camera.aspect) / 2 / Math.tan(THREE.MathUtils.degToRad(FOV) / 2);
        const at = { x: spotlit[0]!.x, y: spotlit[0]!.y, far: far(spotlit[0]!) };
        const go = (v: { x: number; y: number; tall: number; wide: number }, k: number) => Object.assign(at, { x: lerp(at.x, v.x, k), y: lerp(at.y, v.y, k), far: lerp(at.far, far(v), k) });
        turn = 0;
        for (let i = 1; i < 4; i++) {
            const k = smooth(t, STARTS[i]! - 1.15, STARTS[i]! + 0.05);
            go(spotlit[i]!, k);
            // draw back a little on the way, so both steps are seen passing
            at.far *= 1 + Math.sin(k * Math.PI) * 0.16;
            turn += k / 3;
        }
        go(whole, smooth(t, GATHER, GATHER + 1.3));
        const again = smooth(t, RESET + 0.5, LENGTH);
        go(spotlit[0]!, again);
        turn *= 1 - again;
        target.set(at.x, at.y, 0);
        distance = at.far;
    };

    let clock = options.complete ? RESET - 0.8 : 0;
    let reached = -1;
    const pose = (t: number) => {
        const rest = smooth(t, RESET, RESET + 1.1);
        stages.forEach((stage, i) => {
            const { x, top, block, shade, pad, number, tint } = pads[i]!;
            const local = t - STARTS[i]!;
            stage.update(local, rest);
            // the platform rises, its tools land on it, they work, and it makes room for the next one
            const next = STARTS[i + 1];
            const leave = next === undefined ? 0 : smooth(t, next - 0.95, next - 0.25);
            const back = pop(t, GATHER + 0.1 + (2 - i) * 0.12, GATHER + 0.9 + (2 - i) * 0.12);
            const present = (arrive: number) => (t < GATHER ? arrive * (1 - leave) : next === undefined ? arrive : Math.max(0, back)) * (1 - rest);
            const up = Math.max(0, present(pop(local, -1, -0.2)));
            const height = Math.max(0.001, top * up);
            const lit = THREE.MathUtils.clamp(present(smooth(local, -0.45, 0.1)), 0, 1);
            const wide = 0.55 + 0.45 * up;
            block.visible = pad.visible = shade.visible = up > 0.01;
            block.scale.x = block.scale.z = wide;
            pad.scale.set(wide, 1, wide);
            block.scale.y = height / top;
            block.position.y = height / 2;
            pad.position.set(x, height + 0.012, 0);
            tint.color.copy(plain).lerp(tones[i]!, lit);
            number.visible = lit > 0.5;
            number.position.y = height - 0.51;
            number.material.opacity = lit * lit;
            number.material.color.copy(tones[i]!).lerp(night ? white : ink, night ? 0.45 : 0.3);
            shade.material.color.copy(ink).lerp(tones[i]!, night ? 1 : 0.35 * lit);
            shade.material.opacity = night ? 0.34 * lit : 0.34 * Math.min(1, up);
            const land = present(pop(local, -0.4, 0.2));
            stage.root.visible = land > 0.01;
            stage.root.scale.setScalar(Math.max(0.0001, SCALE * land));
            stage.root.position.set(x, height + 0.029 + (1 - smooth(local, -0.4, 0.1)) * 0.5, 0);
        });
        const front = filled(t);
        const tail = Math.min(front, released(t));
        const from = Math.round(tail * PIECES);
        tube.setDrawRange(from * SIDES * 6, Math.max(0, Math.round(front * PIECES) - from) * SIDES * 6);
        sleeve.setDrawRange(from * SIDES * 12, Math.max(0, Math.round(front * PIECES) - from) * SIDES * 12);
        curve.getPointAt(front, head.position);
        head.scale.setScalar(Math.max(0.0001, smooth(t, 0.2, 0.6) * (1 - smooth(t, RESET + 0.7, RESET + 1.1)) * (1 + Math.sin(t * 5) * 0.05)));
        curve.getPointAt(tail, cap.position);
        cap.visible = front - tail > 0.004;
        const tint = colorAt(front);
        const beadMaterial = bead.material as THREE.MeshStandardMaterial;
        beadMaterial.color.copy(tint);
        beadMaterial.emissive.copy(tint);
        beadMaterial.emissiveIntensity = night ? 0.9 : 0.3;
        halo.material.color.copy(tint);

        frame(t);

        const now = t > RESET + 0.3 ? 0 : STARTS.filter((s) => t >= s - 0.5).length;
        if (now !== reached) {
            reached = now;
            options.onStep(now);
        }
    };

    // the view follows the pointer a little
    const lean = { x: 0, y: 0, toX: 0, toY: 0 };
    const onMove = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        const r = canvas.getBoundingClientRect();
        lean.toX = ((e.clientX - r.left) / r.width - 0.5) * 2;
        lean.toY = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    const onLeave = () => Object.assign(lean, { toX: 0, toY: 0 });
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    const resize = () => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (!w || !h) return;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(w, h, false);
        const px = renderer.getDrawingBufferSize(new THREE.Vector2());
        post.setSize(px.x, px.y);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    };
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);

    const draw = () => {
        const around = -0.4 + turn * 0.16 + lean.x * 0.13;
        const above = 0.3 - lean.y * 0.06;
        camera.position.set(Math.sin(around) * Math.cos(above), Math.sin(above), Math.cos(around) * Math.cos(above)).multiplyScalar(distance).add(target);
        camera.lookAt(target);
        key.shadow.needsUpdate = true;
        beam.at.set(target.x - 2.2, target.y + 4.6, target.z - 1.4);
        beam.to.copy(target).sub(beam.at).normalize();
        post.light([beam], null, night ? 1 : 0);
        renderer.setRenderTarget(post.target);
        renderer.clear();
        renderer.render(scene, camera);
        renderer.setRenderTarget(null);
        post.render(camera, clock, { night: night ? 1 : 0, glow: night ? 0.5 : 0.1, floorAt: night ? 1 : 1.6, fadeEdge: 0.3 });
    };

    scene.updateMatrixWorld(true);
    surfaces.apply(scene);
    resize();
    applyTheme();
    pose(clock);
    renderer.setRenderTarget(post.target);
    const ready = renderer.compileAsync(scene, camera).catch(() => {});
    renderer.setRenderTarget(null);
    await Promise.all([ready, post.warm()]);
    draw();
    options.onReady();

    let raf = 0;
    let last = 0;
    let visible = false;
    // on a slow graphics card, draw every second frame
    let half = false;
    let odd = false;
    let slow = 0;
    const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        const ms = now - last;
        last = now;
        slow = ms > 24 && ms < 400 ? slow + 1 : Math.max(0, slow - 0.5);
        if (slow > 40) half = true;
        clock = (clock + Math.min(ms, 50) / 1000) % LENGTH;
        const ease = 1 - Math.exp(-ms / 220);
        lean.x += (lean.toX - lean.x) * ease;
        lean.y += (lean.toY - lean.y) * ease;
        odd = !odd;
        if (half && odd) return;
        pose(clock);
        draw();
    };

    return {
        setVisible: (v) => {
            if (v === visible) return;
            visible = v;
            cancelAnimationFrame(raf);
            if (!v) return;
            last = performance.now();
            raf = requestAnimationFrame(loop);
        },
        setDark: (dark) => {
            night = dark;
            applyTheme();
        },
        dispose: () => {
            cancelAnimationFrame(raf);
            sizes.disconnect();
            canvas.removeEventListener("pointermove", onMove);
            canvas.removeEventListener("pointerleave", onLeave);
            spot.dispose();
            surfaces.dispose();
            post.dispose();
            world.traverse((o) => {
                const s = o as THREE.Sprite;
                if (!s.isSprite) return;
                s.material.map?.dispose();
                s.material.dispose();
            });
            disposeTree(world);
            dispose();
        },
    };
};
