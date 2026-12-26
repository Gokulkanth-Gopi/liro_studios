import * as THREE from "three";
import { softSpot } from "../hero-banner/studio/room";
import { aimSun, createStudio, sun } from "../hero-banner/studio/studio";
import { type Tile, type TileName, buildTile } from "./tiles";

export type TileScene = {
    /** Only tiles on screen are drawn. */
    setVisible: (index: number, visible: boolean) => void;
    setAwake: (awake: boolean) => void;
    dispose: () => void;
};

const FOV = 20;
/** Where the middle of the model sits above the bottom of the tile, and its size, both in pixels. */
const layout = (width: number, height: number, room: number) => {
    const unit = Math.min(height < 440 ? 104 : 132, width / room);
    return { unit, middle: Math.round(unit * 1.26 + Math.max(0, height * 0.24 - unit) * 0.5) };
};

/**
 * Draws all service tiles with one graphics context (browsers allow only a few): each tile
 * is drawn in turn and copied into its own plain canvas.
 */
export const createTileScene = async (tiles: { name: TileName; canvas: HTMLCanvasElement }[], onReady: (index: number) => void): Promise<TileScene> => {
    const { renderer, scene, dispose } = createStudio(document.createElement("canvas"));
    renderer.localClippingEnabled = true;
    scene.environmentIntensity = 0.75;
    const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 60);

    const key = sun("#fff4e6", 1024);
    key.position.set(-3.5, 8, 7);
    key.intensity = 2.3;
    aimSun(key, 2.6, 0.1);
    key.shadow.radius = 3;
    const sky = new THREE.HemisphereLight("#f2f6ff", "#b9c8f5", 0.9);
    scene.add(key, key.target, sky);

    const spot = softSpot();
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 2.1), new THREE.MeshBasicMaterial({ map: spot, color: "#1c2a6e", transparent: true, depthWrite: false, opacity: 0.75 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1.12;
    scene.add(ground);

    const items = tiles.map(({ name, canvas }, i) => {
        const tile: Tile = buildTile(name, spot);
        tile.root.visible = false;
        scene.add(tile.root);
        // start at different moments, so the tiles do not move in step
        return { tile, canvas, ctx: canvas.getContext("2d"), clock: i * 0.7, seen: false, shown: false };
    });

    let buffer = { w: 0, h: 0 };
    const paint = (index: number) => {
        const { tile, canvas, ctx, clock } = items[index]!;
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (!ctx || !w || !h) return;
        const ratio = Math.min(window.devicePixelRatio, 2);
        const [pw, ph] = [Math.round(w * ratio), Math.round(h * ratio)];
        if (canvas.width !== pw || canvas.height !== ph) Object.assign(canvas, { width: pw, height: ph });
        // the shared picture only ever grows, resizing it is slow
        if (pw > buffer.w || ph > buffer.h) {
            buffer = { w: Math.max(pw, buffer.w), h: Math.max(ph, buffer.h) };
            renderer.setPixelRatio(1);
            renderer.setSize(buffer.w, buffer.h, false);
        }
        const { unit, middle } = layout(w, h, tile.width);
        const distance = h / unit / 2 / Math.tan(THREE.MathUtils.degToRad(FOV) / 2);
        camera.aspect = w / h;
        camera.position.set(0, distance * 0.19, distance * 0.98);
        camera.lookAt(0, 0, 0);
        camera.setViewOffset(w, h, 0, middle - h / 2, w, h);

        items.forEach((o) => (o.tile.root.visible = o.tile === tile));
        tile.update(clock % tile.length);
        key.shadow.needsUpdate = true;
        renderer.setViewport(0, 0, pw, ph);
        renderer.setScissor(0, 0, pw, ph);
        renderer.setScissorTest(true);
        renderer.render(scene, camera);
        ctx.clearRect(0, 0, pw, ph);
        // the viewport starts at the bottom left of the shared picture
        ctx.drawImage(renderer.domElement, 0, buffer.h - ph, pw, ph, 0, 0, pw, ph);
    };

    // compile everything in the background before the first tile moves
    items.forEach((o) => (o.tile.root.visible = true));
    await renderer.compileAsync(scene, camera).catch(() => {});

    let raf = 0;
    let last = 0;
    let awake = true;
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
        items.forEach((o) => o.seen && (o.clock += Math.min(ms, 50) / 1000));
        odd = !odd;
        if (half && odd) return;
        items.forEach((o, i) => {
            if (!o.seen) return;
            paint(i);
            if (!o.shown) {
                o.shown = true;
                onReady(i);
            }
        });
    };
    const sync = () => {
        const run = awake && items.some((o) => o.seen);
        if (run && !raf) {
            last = performance.now();
            raf = requestAnimationFrame(loop);
        } else if (!run) {
            cancelAnimationFrame(raf);
            raf = 0;
        }
    };

    return {
        setVisible: (index, visible) => {
            items[index]!.seen = visible;
            sync();
        },
        setAwake: (v) => {
            awake = v;
            sync();
        },
        dispose: () => {
            cancelAnimationFrame(raf);
            spot.dispose();
            dispose();
        },
    };
};
