import * as THREE from "three";
import { box, mesh } from "../../hero-banner/studio/models";
import { drawing } from "../../hero-banner/studio/draw";
import { softShadow } from "../../hero-banner/studio/shadow";
import { aimSun, createStudio, disposeTree, sun } from "../../hero-banner/studio/studio";
import { createSurfaces, finish } from "../../hero-banner/studio/surface";

export type BookScene = {
    /** Turn to a page (0 is the cover). `single`: fill the view with that page alone. */
    show: (page: number, single: boolean) => void;
    setDark: (dark: boolean) => void;
    setVisible: (visible: boolean) => void;
    dispose: () => void;
};

type Options = {
    /** Cover, then the inside pages, in reading order. */
    pages: string[];
    dark: boolean;
    onTurn: (dir: 1 | -1) => void;
};

const { clamp, lerp, smoothstep, damp } = THREE.MathUtils;
/** Page size; the cover stands out a little on three sides. */
const W = 0.8;
const H = 1;
const LIP = 0.014;
const BOARD = 0.018;
const BLOCK = 0.03;
const CLOSED = BOARD * 1.5 + BLOCK + 0.012;
const ALONG = 44;
const ACROSS = 10;
const TURN = 1.25;
const FOV = 13;

/** A sheet of paper: two printed sides on one bending surface. */
const createSheet = (front: THREE.Material, back: THREE.Material) => {
    const count = (ALONG + 1) * (ACROSS + 1);
    const at = new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage);
    const side = (material: THREE.Material, up: boolean) => {
        const uv = new Float32Array(count * 2);
        const index: number[] = [];
        for (let j = 0; j <= ACROSS; j++)
            for (let i = 0; i <= ALONG; i++) {
                const k = j * (ALONG + 1) + i;
                uv.set([up ? i / ALONG : 1 - i / ALONG, 1 - j / ACROSS], k * 2);
                if (i === ALONG || j === ACROSS) continue;
                const [a, b, c, d] = [k, k + 1, k + ALONG + 1, k + ALONG + 2];
                index.push(...(up ? [a, c, b, b, c, d] : [a, b, c, b, d, c]));
            }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", at);
        g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
        g.setIndex(index);
        const m = mesh(g, material);
        m.frustumCulled = false;
        return m;
    };
    const sides = [side(front, true), side(back, false)];
    const root = new THREE.Group().add(...sides);

    /**
     * `turned` goes 0 (lying on the right) to 1 (on the left). `lead` is the way the free edge
     * runs ahead of the spine: 1 going left, -1 going right. `relaxed`: how open the book is.
     */
    const bend = (turned: number, lead: number, relaxed: number, rightY: number, leftY: number) => {
        const ds = W / ALONG;
        for (let j = 0; j <= ACROSS; j++) {
            const v = j / ACROSS;
            // the lower corner, where the hand is, goes first
            const p = clamp(turned + lead * (v - 0.5) * 0.1 * Math.sin(turned * Math.PI), 0, 1);
            const air = Math.sin(p * Math.PI);
            let x = 0;
            let y = lerp(rightY, leftY, p);
            for (let i = 0; i <= ALONG; i++) {
                at.setXYZ(j * (ALONG + 1) + i, x, y, (v - 0.5) * H);
                const s = (i + 0.5) / ALONG;
                // at rest a page climbs out of the spine and settles down again
                const rest = (0.62 * Math.exp(-s * 12) - 0.06 * smoothstep(s, 0.1, 0.4)) * relaxed;
                const a = p * Math.PI + (1 - 2 * p) * rest + lead * air * (1.9 * s - 0.66);
                x += Math.cos(a) * ds;
                y = Math.max(y + Math.sin(a) * ds, 0.004);
            }
        }
        at.needsUpdate = true;
        sides.forEach((m) => m.geometry.computeVertexNormals());
    };
    return { root, bend };
};

/** Edges of many thin pages. */
const pageEdges = () => {
    const t = drawing(256, 64, (c) => {
        c.fillStyle = "#e9e4d8";
        c.fillRect(0, 0, 256, 64);
        for (let y = 0; y < 64; y += 3) {
            c.fillStyle = `rgba(90,80,62,${0.18 + ((y * 7) % 5) * 0.05})`;
            c.fillRect(0, y, 256, 1);
        }
    });
    t.wrapS = THREE.RepeatWrapping;
    return t;
};

/** A blurred page shape; the page itself fills the middle half of the picture. */
const restShadow = () => drawing(256, 256, (c) => {
    // drawn off the canvas so that only the blurred shadow lands on it
    c.shadowColor = "#fff";
    c.shadowBlur = 26;
    c.shadowOffsetX = 512;
    c.fillRect(64 - 512, 64, 128, 128);
});

/**
 * The brand book as an object: a hard cover with the client's artwork, a block of pages and
 * sheets that bend while they turn. Transparent canvas, so it lies on the page itself.
 */
export const createBookScene = async (canvas: HTMLCanvasElement, options: Options): Promise<BookScene> => {
    const { renderer, scene, dispose } = createStudio(canvas);
    const small = canvas.clientWidth < 600;
    const surfaces = createSurfaces(renderer, small);
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 30);

    const loader = new THREE.TextureLoader();
    const prints = await Promise.all(options.pages.map(async (url) => {
        const t = await loader.loadAsync(url);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = renderer.capabilities.getMaxAnisotropy();
        return t;
    }));

    const key = sun("#fff4e6", small ? 1024 : 2048);
    key.position.set(-3, 9, -2);
    aimSun(key, 1.75, 0.02);
    const sky = new THREE.HemisphereLight("#f5f8ff", "#d9d2c6", 1);
    scene.add(key, key.target, sky);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ color: "#141826", opacity: 0.3 }));
    floor.material.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace("#include <shadowmap_pars_fragment>", softShadow(small));
    };
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;

    // soft darkness where the book rests on the page
    const under = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: restShadow(), color: "#0a0d18", transparent: true, depthWrite: false }));
    under.rotation.x = -Math.PI / 2;
    under.position.y = 0.001;

    const book = new THREE.Group();
    scene.add(book, floor, under);

    // materials: silk paper inside, a laminated cover outside
    const paper = (map: THREE.Texture | null, color = "#ffffff") => finish(new THREE.MeshStandardMaterial({ map, color, roughness: 0.62 }), "plaster", { scale: 2.2, relief: 0.03, tint: 0.12, rough: 0.15 });
    const bound = finish(new THREE.MeshPhysicalMaterial({ color: "#b98a25", roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.2 }), "powder", { relief: 0.05 });
    const navy = paper(null, "#13224a");
    const print = new THREE.MeshPhysicalMaterial({ map: prints[0]!, roughness: 0.4, clearcoat: 0.75, clearcoatRoughness: 0.16 });
    const boardSize = [W + LIP * 1.4, H + LIP * 2] as const;
    const board = () => mesh(box(boardSize[0], BOARD, boardSize[1], 0.004), bound, boardSize[0] / 2, 0, 0);
    const face = (material: THREE.Material, y: number, inset = 0) => {
        const m = mesh(new THREE.PlaneGeometry(boardSize[0] - 0.004 - inset, boardSize[1] - 0.004 - inset), material, boardSize[0] / 2, y, 0);
        m.rotation.x = y > 0 ? -Math.PI / 2 : Math.PI / 2;
        m.castShadow = false;
        return m;
    };

    // back cover with the block of pages on it
    const back = new THREE.Group().add(board());
    back.position.y = BOARD / 2;
    const edges = pageEdges();
    const block = mesh(new THREE.BoxGeometry(W - 0.004, BLOCK, H - 0.004), new THREE.MeshStandardMaterial({ map: edges, roughness: 0.85 }), W / 2, BOARD + BLOCK / 2, 0);
    // front cover, hinged at the spine: its outside looks up while the book is closed
    const front = new THREE.Group().add(board(), face(print, BOARD / 2 + 0.0006), face(navy, -BOARD / 2 - 0.0006, 0.018));
    const spine = mesh(box(CLOSED + 0.008, BOARD * 0.7, boardSize[1], 0.005), bound);
    book.add(back, block, front, spine);

    // page 2 | 3, page 4 | 5, and page 6 on top of the block
    const sheets = [[1, 2], [3, 4], [5, 5]].map(([a, b]) => createSheet(paper(prints[a!]!), paper(prints[b!]!)));
    sheets.forEach((s) => book.add(s.root));

    /** What can turn: the cover, then two sheets. `p` runs 0 to 1, `lead` is its present direction. */
    const movers = [0, 1, 2].map(() => ({ p: 0, target: 0, lead: 1 }));
    let held: { i: number; from: number; x: number; dir: 1 | -1 } | null = null;
    let page = 0;
    let single = false;
    const ease = (p: number) => p * p * (3 - 2 * p);

    const view = { x: W / 2, open: 0, one: 0, tiltX: 0, tiltY: 0 };
    const lean = { x: 0, y: 0 };
    let hover = 0;
    let peek = 0;

    const pose = () => {
        const [cover, ...leaves] = movers.map((m) => ease(m.p)) as [number, number, number];
        front.rotation.z = cover * Math.PI;
        front.position.set(lerp(0, 0.004, cover), lerp(CLOSED, BOARD / 2, cover), 0);
        spine.rotation.z = lerp(Math.PI / 2, Math.PI, cover);
        spine.position.set(lerp(-BOARD * 0.35, 0, cover), lerp(CLOSED / 2 + BOARD * 0.25, BOARD * 0.35, cover), 0);
        under.position.set(lerp(W / 2, 0, cover) + 0.012, 0.001, 0.035);
        under.scale.set(lerp(W, W * 2, cover) * 2.02, H * 2.04, 1);
        const relaxed = smoothstep(cover, 0.25, 1);
        sheets.forEach((s, i) => {
            const turned = leaves[i] ?? 0;
            // the corner of the next page lifts when the pointer comes near
            const lift = i === leaves.filter((l) => l > 0.5).length && cover > 0.98 && !held ? peek * 0.045 : 0;
            s.bend(i < 2 ? Math.max(turned, lift) : 0, movers[i + 1]?.lead ?? 1, relaxed, BOARD + BLOCK + 0.002 + (2 - i) * 0.0016, BOARD + 0.003 + i * 0.0016);
        });
    };

    /** The canvas is taller than its stage, so a rising page is never cut off. */
    let room = 1;
    const resize = () => {
        const [w, h] = [canvas.clientWidth, canvas.clientHeight];
        if (!w || !h) return;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        const stage = canvas.closest<HTMLElement>(".bb-stage")!;
        room = h / stage.clientHeight;
        camera.setViewOffset(w, h, 0, canvas.offsetTop + (h - stage.clientHeight) / 2, w, h);
        wake();
    };

    const target = new THREE.Vector3();
    const draw = () => {
        const above = lerp(lerp(0.92, 1.27, view.open), 1.3, view.one) - lean.y * 0.05;
        const around = lerp(-0.26, 0, view.open) + lean.x * 0.025;
        const wide = lerp(lerp(1.35, 1.9, view.open), 1.08, view.one);
        const tall = lerp(lerp(1.12, 1.14, view.open), 1.14, view.one);
        const far = Math.max(wide / camera.aspect, tall * room) / 2 / Math.tan(THREE.MathUtils.degToRad(FOV) / 2) + 0.12;
        target.set(view.x, 0.03, lerp(0.02, 0.01, view.open));
        camera.position.set(Math.sin(around) * Math.cos(above), Math.sin(above), Math.cos(around) * Math.cos(above)).multiplyScalar(far).add(target);
        camera.lookAt(target);
        key.shadow.needsUpdate = true;
        renderer.render(scene, camera);
    };

    /** One step of the animation; true while something still moves. */
    const step = (dt: number) => {
        let busy = !!held;
        movers.forEach((m, i) => {
            if (held?.i === i || m.p === m.target) return;
            busy = true;
            const up = m.target > m.p;
            // when several turn, each waits until the one before it is on its way
            const ahead = movers[up ? i - 1 : i + 1];
            if (ahead && ahead.target === m.target && (up ? ahead.p < 0.22 : ahead.p > 0.78)) return;
            m.lead = damp(m.lead, up ? 1 : -1, 9, dt);
            m.p = up ? Math.min(m.target, m.p + dt / TURN) : Math.max(m.target, m.p - dt / TURN);
        });
        const open = ease(movers[0]!.p);
        const side = page === 0 || page % 2 ? W / 2 : -W / 2;
        const goal = { x: single ? side : lerp(W / 2, 0, open), open, one: single ? 1 : 0 };
        const near = (a: number, b: number, rate = 5) => (Math.abs(a - b) < 0.0004 ? b : damp(a, b, rate, dt));
        const next = { ...view, x: near(view.x, goal.x, single ? 2.8 : 5), open: goal.open, one: near(view.one, goal.one) };
        const leanX = near(lean.x, view.tiltX);
        const leanY = near(lean.y, view.tiltY);
        const lifted = near(peek, hover);
        busy ||= next.x !== view.x || next.open !== view.open || next.one !== view.one || leanX !== lean.x || leanY !== lean.y || lifted !== peek;
        Object.assign(view, next);
        Object.assign(lean, { x: leanX, y: leanY });
        peek = lifted;
        return busy;
    };

    let raf = 0;
    let last = 0;
    let visible = false;
    const loop = (now: number) => {
        const busy = step(Math.min(now - last, 50) / 1000);
        last = now;
        pose();
        draw();
        // a still book costs nothing
        raf = busy && visible ? requestAnimationFrame(loop) : 0;
    };
    function wake() {
        if (raf || !visible) return;
        last = performance.now();
        raf = requestAnimationFrame(loop);
    }

    // hand: drag a page across, or click the side to turn to
    let press: { x: number; y: number; id: number } | null = null;
    const pageWidth = () => (canvas.clientHeight / room) * 0.75;
    const onDown = (e: PointerEvent) => {
        if (e.button) return;
        press = { x: e.clientX, y: e.clientY, id: e.pointerId };
    };
    const onMove = (e: PointerEvent) => {
        const r = canvas.getBoundingClientRect();
        if (e.pointerType !== "touch") {
            view.tiltX = ((e.clientX - r.left) / r.width - 0.5) * 2;
            view.tiltY = ((e.clientY - r.top) / r.height - 0.5) * 2;
            hover = e.clientX > r.left + r.width / 2 ? 1 : 0;
        }
        if (press && !held && !single && Math.abs(e.clientX - press.x) > 8) {
            const dir = e.clientX < press.x ? 1 : -1;
            const i = dir === 1 ? movers.findIndex((m) => m.target === 0) : movers.findLastIndex((m) => m.target === 1);
            if (i >= 0) {
                held = { i, from: movers[i]!.p, x: press.x, dir };
                canvas.setPointerCapture(press.id);
            }
        }
        if (held) {
            const m = movers[held.i]!;
            const to = clamp(held.from + (held.x - e.clientX) / (pageWidth() * 1.7), 0, 1);
            m.lead = damp(m.lead, held.dir, 12, 0.03);
            m.p = to;
        }
        wake();
    };
    const onUp = (e: PointerEvent) => {
        if (!press) return;
        const dx = e.clientX - press.x;
        const still = Math.abs(dx) < 8 && Math.abs(e.clientY - press.y) < 8;
        if (held) {
            const { dir } = held;
            const moved = Math.abs(movers[held.i]!.p - held.from);
            held = null;
            if (moved > 0.16) options.onTurn(dir);
        } else if (single && Math.abs(dx) > 40) options.onTurn(dx < 0 ? 1 : -1);
        else if (still && e.type === "pointerup") {
            const r = canvas.getBoundingClientRect();
            options.onTurn(page === 0 || e.clientX > r.left + r.width / 2 ? 1 : -1);
        }
        press = null;
        wake();
    };
    const onLeave = () => {
        hover = view.tiltX = view.tiltY = 0;
        wake();
    };
    const listen = { pointerdown: onDown, pointermove: onMove, pointerup: onUp, pointercancel: onUp, pointerleave: onLeave };
    (Object.keys(listen) as (keyof typeof listen)[]).forEach((k) => canvas.addEventListener(k, listen[k]));

    const setDark = (dark: boolean) => {
        key.intensity = dark ? 1.5 : 1.9;
        sky.intensity = dark ? 0.3 : 0.5;
        scene.environmentIntensity = dark ? 0.32 : 0.42;
        floor.material.color.set(dark ? "#000000" : "#141826");
        floor.material.opacity = dark ? 0.35 : 0.12;
        under.material.opacity = dark ? 0.8 : 0.38;
        under.material.color.set(dark ? "#000000" : "#0a0d18");
        wake();
        if (!visible) draw();
    };

    scene.updateMatrixWorld(true);
    surfaces.apply(scene);
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    resize();
    pose();
    await renderer.compileAsync(scene, camera).catch(() => {});
    setDark(options.dark);

    return {
        show: (to, alone) => {
            page = to;
            single = alone;
            const open = to === 0 ? 0 : 1 + Math.floor(to / 2);
            movers.forEach((m, i) => (m.target = i < open ? 1 : 0));
            wake();
        },
        setDark,
        setVisible: (v) => {
            visible = v;
            if (v) return wake();
            cancelAnimationFrame(raf);
            raf = 0;
        },
        dispose: () => {
            visible = false;
            cancelAnimationFrame(raf);
            sizes.disconnect();
            (Object.keys(listen) as (keyof typeof listen)[]).forEach((k) => canvas.removeEventListener(k, listen[k]));
            surfaces.dispose();
            disposeTree(book);
            dispose();
        },
    };
};
