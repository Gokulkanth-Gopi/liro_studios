import * as THREE from "three";
import { createBaker } from "./bake";
import { createMirror } from "./mirror";
import { breathe } from "./pace";
import { type Key, buildPath } from "./path";
import { photoMaterial } from "./photo";
import { type Beam, createPost } from "./post";
import { ROOM, buildRoom, softSpot } from "./room";
import { INTO_LENS, OUT_OF_LENS } from "./steps";
import { CAMERA_CENTRE, SCREEN, buildStory } from "./story";
import { aimSun, createStudio, sun } from "./studio";
import { createSurfaces } from "./surface";
import { SENSOR, buildTunnel } from "./tunnel";

export type HeroScene = {
    resize: () => void;
    setVisible: (visible: boolean) => void;
    setPointer: (x: number, y: number) => void;
    setDark: (dark: boolean) => void;
    /** Scroll position in the journey: 0 = whole room, 1 = finished logo. */
    setProgress: (progress: number) => void;
    dispose: () => void;
};

type Mode = "room" | "tunnel" | "story";

const INTRO = 0.7;
const STAGGER = 0.07;
/** The lens and what follows live high above the room, clear of its lamps and shadows. */
const LIFT = 60;
/** How far the journey goes while the scenes after the room are still being made. */
const WAIT_AT = 0.27;
const HOME: [number, number, number] = [0, 0.9, 0];
const HOME_YAW = Math.PI / 4;
const HOME_PITCH = 0.6;
const HOME_FOV = 17;

const { clamp, lerp, smoothstep } = THREE.MathUtils;
const easeOutBack = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
const reach = (height: number, fov: number) => height / 2 / Math.tan(THREE.MathUtils.degToRad(fov) / 2);

/**
 * The home story, one continuous camera move:
 * studio room > round the camera and into its lens > the sensor > the same photo on the
 * camera's screen > the edit lab > the logo.
 *
 * Light: one sun with a true penumbra (shadow.ts), plus sky light and colour bounce worked
 * out once for every vertex when the scene starts (bake.ts). At night the room's own lamps
 * take over. The room stands still after its intro, so its shadow maps are drawn once; the
 * sun then follows the story and is redrawn as things move.
 *
 * The room is shown as soon as it is built. The lens, the edit lab and the logo come much
 * further down the page, so they are made once the room has furnished itself.
 *
 * The varnished floor mirrors the room (mirror.ts). Beams of light, glow and the colour
 * grade are added to the finished picture (post.ts).
 */
export const createHeroScene = async (canvas: HTMLCanvasElement, options: { reducedMotion: boolean; dark: boolean }): Promise<HeroScene> => {
    const { reducedMotion } = options;
    const small = canvas.clientWidth < 768;
    const { renderer, scene, dispose } = createStudio(canvas, false); // post.ts smooths the edges
    const camera = new THREE.PerspectiveCamera(HOME_FOV, 1, 1, 120);
    scene.add(camera);

    const shotTarget = new THREE.WebGLRenderTarget(small ? 768 : 1536, small ? 512 : 1024, { type: THREE.HalfFloatType, samples: 4 });
    const photo = photoMaterial(shotTarget.texture);

    const mirror = createMirror(renderer, scene, small);
    await breathe();
    const room = await buildRoom(photo, mirror.uniforms);
    await breathe();
    /** What the camera meets after the room; made later, see `prepareRest`. */
    let tunnel: ReturnType<typeof buildTunnel> | null = null;
    let story: ReturnType<typeof buildStory> | null = null;
    scene.add(room.root, room.lamps);

    const key = sun("#fff1dc", small ? 1024 : 2048);
    scene.add(key, key.target);
    const post = createPost(renderer, small, key);

    // Procedural materials, then the light every surface gets from sky and surroundings
    const surfaces = createSurfaces(renderer, small);
    const baker = createBaker(renderer, small);
    surfaces.light.bakeMap.value = baker.texture;
    surfaces.apply(scene);
    await breathe();
    await baker.bake([room.root], small ? 64 : 160);
    await breathe();

    // Soft pool of shade under the floating room
    const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(ROOM.w * 1.7, ROOM.d * 1.7),
        new THREE.MeshBasicMaterial({ map: softSpot(), color: "#2a3570", transparent: true, depthWrite: false })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1.1;
    scene.add(ground);

    // Dark of the lens: covers the hand-over from the room to the barrel
    const veil = new THREE.Mesh(
        new THREE.PlaneGeometry(40, 40),
        new THREE.MeshBasicMaterial({ color: "#0c1133", transparent: true, depthTest: false, depthWrite: false, toneMapped: false })
    );
    veil.renderOrder = 999;
    camera.add(veil);

    /* ------------------------------------------------------- light and mode */
    let night = options.dark ? 1 : 0;
    let nightTarget = night;
    let mode: Mode = "room";
    const [rimA, rimB] = room.rims;
    const lampHome = room.rims.map((l) => l.position.clone());

    const sunRays = {
        color: new THREE.Color(),
        min: new THREE.Vector3(-ROOM.w / 2, 0, -ROOM.d / 2),
        max: new THREE.Vector3(ROOM.w / 2, ROOM.h + 0.5, ROOM.d / 2),
    };
    // two stage lights over the edit lab and the logo
    const stageBeams: Beam[] = [-1, 1].map((side) => {
        const at = new THREE.Vector3(side * 3.4, LIFT + 4.2, -1.6);
        return { at, to: new THREE.Vector3(side * 0.3, LIFT - 0.6, -0.4).sub(at).normalize(), color: side < 0 ? "#7cc4ff" : "#a4f09a", power: 0.7, reach: 7, spread: 0.955, from: 3 };
    });

    const tint = new THREE.Color();
    const applyNight = () => {
        room.setNight(night);
        tunnel?.setNight(night);
        story?.setNight(night);
        const inRoom = mode === "room";
        key.intensity = inRoom ? lerp(3.1, 0.24, night) : lerp(2.5, 2.1, night);
        key.color.set("#fff1dc").lerp(tint.set(inRoom ? "#8fa2ff" : "#cfd8ff"), night);
        const { skyLight, bounceLight } = surfaces.light;
        skyLight.value.set("#e6edff").lerp(tint.set("#6f7dee"), night).multiplyScalar(inRoom ? lerp(1.05, 0.42, night) : lerp(1.35, 0.6, night));
        bounceLight.value.set("#fff0de").lerp(tint.set(inRoom ? "#ffc98f" : "#a9b4ff"), night).multiplyScalar(inRoom ? lerp(1.7, 0.55, night) : lerp(1.7, 0.7, night));
        ground.material.opacity = lerp(0.4, 0.75, night);
        ground.material.color.set("#2a3570").lerp(new THREE.Color("#05060f"), night);
        mirror.uniforms.mirrorGain.value = inRoom ? lerp(1.5, 3.2, night) : 0;
        if (inRoom) {
            sunRays.color.set("#fff0d2").multiplyScalar(0.024 * (1 - night));
            post.light(room.beams, small ? null : sunRays, night);
        } else post.light(mode === "story" ? stageBeams : [], null, night);
        scene.environmentIntensity = inRoom ? lerp(0.5, 0.16, night) : lerp(0.72, 0.55, night);
        if (!inRoom) {
            room.casters.forEach((l) => (l.intensity = 0));
            // two of the room's lamps become coloured rim lights
            rimA.color.set("#5fb7ff");
            rimB.color.set("#7fe27a");
            rimA.intensity = night * 40;
            rimB.intensity = night * 30;
            rimA.distance = rimB.distance = 9;
        }
    };

    const lampColors = room.rims.map((l) => ({ color: l.color.clone(), distance: l.distance }));
    const setMode = (next: Mode) => {
        mode = next;
        const inRoom = next === "room";
        room.root.visible = ground.visible = inRoom;
        if (tunnel) tunnel.root.visible = next === "tunnel";
        if (story) story.root.visible = next === "story";
        const y = inRoom ? 0 : LIFT;
        key.position.set(inRoom ? 5 : 3.5, y + (inRoom ? 11 : 8), 9);
        key.target.position.set(0, y, 0);
        aimSun(key, inRoom ? 7.6 : 4.6, inRoom ? 0.075 : 0.1);
        room.rims.forEach((l, i) => {
            const was = lampColors[i]!;
            if (inRoom) {
                l.position.copy(lampHome[i]!);
                l.color.copy(was.color);
                l.distance = was.distance;
            } else l.position.set(i ? 3.6 : -3.8, LIFT + (i ? -1.2 : 2.2), -2.4);
        });
        applyNight();
        [key, ...(inRoom ? room.casters : [])].forEach((l) => (l.shadow.needsUpdate = true));
    };

    /* ------------------------------------------------------------- the path */
    const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
    const journey = { to: 0, at: 0 };
    let paths: Record<Mode, ReturnType<typeof buildPath>> | null = null;
    const target = new THREE.Vector3();

    const aim = (yaw: number, pitch: number, distance: number, roll = 0) => {
        camera.position.set(
            target.x + Math.sin(yaw) * Math.cos(pitch) * distance,
            target.y + Math.sin(pitch) * distance,
            target.z + Math.cos(yaw) * Math.cos(pitch) * distance
        );
        camera.lookAt(target);
        if (roll) camera.rotateZ(roll);
    };

    const place = () => {
        if (!paths) return;
        const p = journey.at;
        const f = paths[mode](p);
        target.set(f.x, f.y + (mode === "room" ? 0 : LIFT), f.z);
        const distance = reach(f.height, f.fov);
        camera.fov = f.fov;
        camera.near = clamp(distance * 0.04, 0.008, 1);
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        camera.setViewOffset(w, h, f.shiftX * w, f.shiftY * h, w, h);
        // hold still where one picture hands over to the next
        const calm = smoothstep(Math.abs(p - INTO_LENS), 0.005, 0.07) * smoothstep(Math.abs(p - OUT_OF_LENS), 0.005, 0.05);
        aim(f.yaw + pointer.sx * 0.12 * calm, f.pitch - pointer.sy * 0.05 * calm, distance, f.roll);
        const dark = mode === "story" ? 0 : 1 - smoothstep(Math.abs(p - INTO_LENS), 0.004, mode === "room" ? 0.016 : 0.03);
        veil.visible = dark > 0;
        veil.material.opacity = dark;
        veil.position.z = -camera.near * 1.5 - 0.001;
        veil.scale.setScalar(Math.max(0.01, camera.near));
        return f;
    };

    // Measured now, while every piece is full size: the intro starts them all at nothing
    room.root.updateMatrixWorld(true);
    const glass = room.lens.getWorldPosition(new THREE.Vector3());
    const facing = room.lens.getWorldDirection(new THREE.Vector3());

    /** Work out every camera position for the current screen shape. */
    const plan = () => {
        const w = canvas.clientWidth;
        const aspect = camera.aspect;
        const wide = w >= 992;
        // on phones the canvas runs on behind the browser's toolbar: compose for the part above it
        const inner = canvas.closest(".liro-hero-stage")?.querySelector<HTMLElement>(".liro-hero-inner");
        const seenPart = inner ? Math.min(1, inner.offsetHeight / canvas.clientHeight) : 1;
        const area = wide ? { x0: 0.42, x1: 0.95, y0: 0.13, y1: 0.95 } : { x0: 0.03, x1: 0.97, y0: 0.42 * seenPart, y1: 0.89 * seenPart };

        // Opening view: fit the room's silhouette
        const { w: rw, d: rd, h: rh } = ROOM;
        const corners = [-0.24, rh].flatMap((y) => [-1, 1].flatMap((x) => [-1, 1].map((z) => new THREE.Vector3((x * rw) / 2, y, (z * rd) / 2))))
            // the near corner has no walls, so its top does not count
            .filter((c) => !(c.y > 0 && c.x > 0 && c.z > 0));
        camera.clearViewOffset();
        camera.fov = HOME_FOV;
        camera.near = 1;
        camera.updateProjectionMatrix();
        target.set(...HOME);
        let distance = 40;
        let mid = { x: 0, y: 0 };
        const open = wide ? { ...area, x0: 0.39 } : { ...area, y0: 0.54 * seenPart };
        for (let i = 0; i < 4; i++) {
            aim(HOME_YAW, HOME_PITCH, distance);
            camera.updateMatrixWorld(true);
            const seen = corners.map((c) => c.clone().project(camera));
            const xs = seen.map((c) => c.x);
            const ys = seen.map((c) => c.y);
            const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
            mid = { x: (x1 + x0) / 4 + 0.5, y: 0.5 - (y1 + y0) / 4 };
            distance *= Math.max((x1 - x0) / 2 / (open.x1 - open.x0), (y1 - y0) / 2 / (open.y1 - open.y0));
        }
        const height = distance * 2 * Math.tan(THREE.MathUtils.degToRad(HOME_FOV) / 2);
        const overview = { at: HOME, yaw: HOME_YAW, pitch: HOME_PITCH, fov: HOME_FOV, shot: [height, mid.x - (open.x0 + open.x1) / 2, mid.y - (open.y0 + open.y1) / 2] as [number, number, number] };

        const front = Math.atan2(facing.x, facing.z) + (facing.x < 0 ? Math.PI * 2 : 0);
        const lens: [number, number, number] = [glass.x, glass.y, glass.z];
        const body: [number, number, number] = [glass.x - facing.x * 0.3, glass.y, glass.z - facing.z * 0.3];

        const roomKeys: Key[] = [
            { p: 0, ...overview },
            { p: 0.04, ...overview },
            { p: 0.14, at: [2.5, 1.25, -2], yaw: 0.36, pitch: 0.27, fov: 22, fit: [3.9, 3.3] },
            { p: 0.2, at: [2.52, 1.28, -1.7], yaw: 0.62, pitch: 0.22, fov: 24, fit: [3.5, 3] },
            { p: 0.25, at: body, yaw: 2.05, pitch: 0.16, fov: 34, fit: [1.25, 1.1] },
            { p: 0.276, at: lens, yaw: front - 0.28, pitch: 0.06, fov: 38, full: 0.75 },
            { p: INTO_LENS, at: lens, yaw: front, pitch: 0, fov: 42, full: 0.12 },
        ];
        const picture: [number, number] = [SENSOR.w, SENSOR.h];
        const tunnelKeys: Key[] = [
            { p: INTO_LENS, at: [0, 0, 1], yaw: 0, pitch: 0, fov: 64, full: 2, roll: 0 },
            { p: 0.345, at: [0, 0, -5], yaw: 0.05, pitch: 0.03, fov: 66, full: 2, roll: 0.22 },
            { p: 0.41, at: [0, 0, -13], yaw: -0.05, pitch: -0.02, fov: 64, full: 2, roll: 0.3 },
            { p: 0.45, at: [0, 0, -23], yaw: 0, pitch: 0, fov: 56, full: 2, roll: 0.08 },
            { p: OUT_OF_LENS, at: [0, 0, SENSOR.z], yaw: 0, pitch: 0, fov: 40, cover: picture, roll: 0 },
        ];
        const cam: [number, number, number] = [CAMERA_CENTRE.x, CAMERA_CENTRE.y + 0.15, CAMERA_CENTRE.z + 0.4];
        const lab: [number, number, number] = [0.03, -0.18, 1.4];
        const brand: [number, number, number] = [0, 0.5, 0];
        const storyKeys: Key[] = [
            { p: OUT_OF_LENS, at: [0, 0, 0], yaw: 0, pitch: 0, fov: 40, cover: [SCREEN.w, SCREEN.h] },
            { p: 0.535, at: cam, yaw: -0.5, pitch: 0.2, fov: 28, fit: [4.7, 3.5] },
            { p: 0.605, at: cam, yaw: 0.34, pitch: 0.12, fov: 28, fit: [4.7, 3.5] },
            { p: 0.7, at: lab, yaw: -0.34, pitch: 0.1, fov: 26, fit: [5.7, 4.2] },
            { p: 0.81, at: lab, yaw: 0.16, pitch: 0.06, fov: 26, fit: [5.7, 4.2] },
            { p: 0.89, at: brand, yaw: -0.42, pitch: 0.12, fov: 26, fit: [5.9, 4.7] },
            { p: 1, at: brand, yaw: 0.08, pitch: 0.08, fov: 26, fit: [5.9, 4.7] },
        ];
        paths = { room: buildPath(roomKeys, aspect, area), tunnel: buildPath(tunnelKeys, aspect, area), story: buildPath(storyKeys, aspect, area) };
    };

    /* -------------------------------------------------------------- drawing */
    const introEnd = INTRO + room.pieces.length * STAGGER;
    let raf = 0;
    let visible = true;
    let time = reducedMotion ? introEnd : 0;
    let settled = false;
    let turn = 0;
    let resting = 0;
    let drawn = false;
    let last = 0;

    const draw = () => {
        const p = journey.at;
        const next: Mode = p < INTO_LENS ? "room" : p < OUT_OF_LENS ? "tunnel" : "story";
        if (next !== mode) setMode(next);
        if (mode === "room" && !settled) {
            room.pieces.forEach((o, i) => {
                const t = clamp((time - i * STAGGER) / INTRO, 0, 1);
                // not drawn before its turn, so the pieces also reach the graphics card one by one
                o.visible = t > 0;
                o.scale.setScalar(Math.max(0.0001, easeOutBack(t)));
            });
            const last = time >= introEnd;
            // by day the lamps are off, so their shadows can wait until everything stands still
            const lights = [key, ...(night > 0 || last ? room.casters : [])];
            // a phone redraws one light's shadows per frame, in turn: too quick to see, far less work
            if (small && !reducedMotion) lights[turn++ % lights.length]!.shadow.needsUpdate = true;
            else lights.forEach((l) => (l.shadow.needsUpdate = true));
            // the shade under each piece arrives with it
            surfaces.light.bakeMix.value = clamp(time / introEnd, 0, 1);
            // everything stands still: each light still gets its turn before the picture rests
            if (last) resting++;
            settled = last && (!small || reducedMotion || resting >= lights.length);
        }
        place();
        if (mode === "tunnel") tunnel?.update(camera.position.z, time);
        if (mode === "story") {
            story?.update(p, time);
            key.shadow.needsUpdate = true;
        }
        present();
    };

    const present = () => {
        // while the room furnishes itself, a phone renews the floor's reflection every other frame
        if (mode === "room" && (!small || settled || turn % 2)) mirror.render(camera, [...room.below, ground, veil]);
        renderer.setRenderTarget(post.target);
        renderer.clear();
        renderer.render(scene, camera);
        renderer.setRenderTarget(null);
        post.render(camera, time, { night, glow: lerp(0.2, 0.5, night), floorAt: lerp(1.6, 1, night) });
    };

    const eye = new THREE.PerspectiveCamera(33, 1.5, 0.1, 30);
    eye.position.set(2.5, 1.3, -0.55);
    const eyeOn = new THREE.Vector3(2.62, 0.68, -2.7);
    eye.lookAt(eyeOn);
    /** Take the picture the story is about: the product set, seen from the studio camera. */
    const takePhoto = () => {
        const was = night;
        night = 0;
        setMode("room");
        // only what is in the picture: drawing off screen needs its own version of each shader
        const others = room.root.children.filter((o) => o.visible && !room.subject.includes(o as THREE.Group));
        others.forEach((o) => (o.visible = false));
        // the sun's shadow map closes in on the products, for crisp contact shadows
        key.position.add(eyeOn);
        key.target.position.copy(eyeOn);
        aimSun(key, 2.4, 0.075);
        renderer.setRenderTarget(shotTarget);
        renderer.render(scene, eye);
        renderer.setRenderTarget(null);
        others.forEach((o) => (o.visible = true));
        night = was;
        setMode("room");
    };

    /** Draw each later scene once up front so nothing compiles or uploads mid-scroll. */
    const warmUp = async () => {
        const view = new THREE.PerspectiveCamera(60, 1, 0.1, 120);
        view.position.set(0, LIFT, 6);
        // drawn into a tiny picture of the same kind as the real one, so the same shaders get built
        const tiny = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: 4 });
        for (const m of ["tunnel", "story"] as Mode[]) {
            await breathe();
            if (gone) break;
            setMode(m);
            const shown: THREE.Object3D[] = [];
            (m === "story" ? story : tunnel)?.root.traverse((o) => {
                if (!o.visible) shown.push(o);
                o.visible = true;
            });
            renderer.setRenderTarget(tiny);
            renderer.render(scene, view);
            renderer.setRenderTarget(null);
            shown.forEach((o) => (o.visible = false));
        }
        tiny.dispose();
        await breathe();
        if (!gone) setMode("room");
    };

    let complete = false;
    /** Build, light and warm up the scenes after the room, in small steps while the room is on show. */
    const prepareRest = async () => {
        const place = (root: THREE.Object3D) => {
            root.position.y = LIFT;
            root.visible = false;
            surfaces.apply(root);
            scene.add(root);
        };
        await breathe();
        if (gone) return;
        tunnel = buildTunnel(photo);
        place(tunnel.root);
        await breathe();
        if (gone) return;
        story = buildStory(shotTarget.texture, small);
        place(story.root);
        for (const group of story.still) {
            await breathe();
            if (gone) return;
            await baker.bake(group, small ? 40 : 80);
        }
        if (gone) return;
        applyNight();
        renderer.setRenderTarget(shotTarget);
        const shaders = [tunnel, story].map(({ root }) => renderer.compileAsync(root, camera, scene));
        renderer.setRenderTarget(null);
        await Promise.all(shaders);
        await warmUp();
        complete = !gone;
    };
    let rest: Promise<void> | null = null;

    // Slower graphics cards get fewer pixels instead of a stutter
    let quality = 1;
    let frames = 0;
    let spent = 0;
    let strikes = 0;
    const watchSpeed = (ms: number) => {
        if (ms > 400) return; // the tab was away
        frames++;
        spent += ms;
        // judged over half a second: a busy card delivers quick and very late frames in turn
        if (spent < 500) return;
        const average = spent / frames;
        frames = spent = 0;
        strikes = average > 22 ? strikes + 1 : 0;
        // one slow spell can be the page loading; two in a row is the card
        if (strikes < 2 || quality <= 0.55) return;
        strikes = 0;
        quality = Math.max(0.55, quality * 0.85);
        setSize();
    };

    const loop = (now: number) => {
        // while the later scenes are being made, slow frames say nothing about the graphics card
        if (complete && drawn) watchSpeed(now - last);
        const elapsed = Math.max(0, now - last) / 1000;
        const dt = Math.min(0.05, elapsed);
        last = now;
        // the arrival follows the clock, not the frame count, and is over once the visitor scrolls on
        time += settled ? dt : Math.min(0.4, elapsed);
        if (!settled && journey.to > 0.04) time = Math.max(time, introEnd);
        const k = 1 - Math.exp(-dt * 4);
        const before = pointer.sx + pointer.sy;
        pointer.sx += (pointer.x - pointer.sx) * k;
        pointer.sy += (pointer.y - pointer.sy) * k;
        // a very quick visitor waits in front of the lens until what lies behind it is ready
        const goal = complete ? journey.to : Math.min(journey.to, WAIT_AT);
        const step = (goal - journey.at) * (1 - Math.exp(-dt * 7));
        const moving = Math.abs(step) > 0.000005;
        journey.at = moving ? journey.at + step : goal;
        const fading = night !== nightTarget;
        if (fading) {
            night += Math.sign(nightTarget - night) * Math.min(dt / 0.8, Math.abs(nightTarget - night));
            applyNight();
        }
        // The room stands still, so leave the picture as it is unless something changed
        drawn = mode !== "room" || !settled || fading || moving || Math.abs(pointer.sx + pointer.sy - before) > 0.00005;
        if (drawn) draw();
        if (settled) rest ??= prepareRest().catch((err) => console.warn("3D story unavailable", err));
        raf = requestAnimationFrame(loop);
    };
    const start = () => {
        if (!ready || raf || reducedMotion || !visible) return;
        last = performance.now();
        raf = requestAnimationFrame(loop);
    };
    const stop = () => {
        cancelAnimationFrame(raf);
        raf = 0;
    };

    const setSize = () => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        // Cap the pixels drawn, so large sharp screens stay smooth inside the lens
        const full = Math.min(window.devicePixelRatio, small ? 1.75 : 2, Math.max(1, Math.sqrt(2.6e6 / (w * h))));
        renderer.setPixelRatio(Math.max(0.8, full * quality));
        renderer.setSize(w, h, false);
        const px = renderer.getDrawingBufferSize(new THREE.Vector2());
        post.setSize(px.x, px.y);
        mirror.setSize(px.x, px.y);
    };
    const resize = () => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (!ready || !w || !h) return;
        setSize();
        camera.aspect = w / h;
        plan();
        draw();
    };

    // Shaders compile in the background; the page stays responsive and the room arrives when they are done
    let ready = false;
    let gone = false;
    const begin = async () => {
        if (gone) return;
        takePhoto();
        await breathe();
        if (gone) return;
        ready = true;
        resize();
        start();
    };
    setMode("room");
    camera.updateMatrixWorld(true);
    renderer.setRenderTarget(shotTarget);
    const forPhoto = room.subject.map((o) => renderer.compileAsync(o, eye, scene));
    const forRoom = renderer.compileAsync(scene, camera);
    renderer.setRenderTarget(null);
    const compiling = Promise.all([...forPhoto, forRoom, post.warm()]);
    compiling.then(begin, begin);

    return {
        resize,
        setVisible: (v) => {
            visible = v;
            if (v) start();
            else stop();
        },
        setPointer: (x, y) => {
            pointer.x = x;
            pointer.y = y;
        },
        setDark: (dark) => {
            nightTarget = dark ? 1 : 0;
            if (reducedMotion) {
                night = nightTarget;
                applyNight();
                if (ready) draw();
            }
        },
        setProgress: (p) => {
            journey.to = reducedMotion ? 0 : clamp(p, 0, 1);
        },
        dispose: () => {
            gone = true;
            stop();
            // Three.js still looks at the materials while shaders are being built, so
            // leaving the page in that moment must not take them away
            void compiling.catch(() => {}).then(() => rest).then(() => {
                shotTarget.dispose();
                surfaces.dispose();
                baker.dispose();
                mirror.dispose();
                post.dispose();
                dispose();
            });
        },
    };
};
