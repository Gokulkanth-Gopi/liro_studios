import * as THREE from "three";
import { softShadow } from "../hero-banner/studio/shadow";
import { aimSun, createStudio, sun } from "../hero-banner/studio/studio";
import { cloudMaterial, earthMaterial, loadEarth } from "./earth";
import { PIN_ROOM, pinOnGlobe, pinPicture } from "./pins";
import { HUB, PLACES, type Place } from "./places";

export type GlobeScene = {
    resize: () => void;
    setVisible: (visible: boolean) => void;
    setDark: (dark: boolean) => void;
    /** Turn a place to the front. null lets the globe sway around Salem again. */
    focus: (place: Place | null) => void;
    /** Fly down to a place until the globe fills the view. `now` skips the flight. */
    dive: (place: Place, now?: boolean) => Promise<void>;
    /** Fly back out to the whole globe. */
    rise: () => Promise<void>;
    /** Street map zoom that matches the picture at the end of a dive. */
    mapZoom: (place: Place) => number;
    dispose: () => void;
};

type Options = {
    dark: boolean;
    reducedMotion: boolean;
    hubLabel: HTMLElement;
    placeLabel: HTMLElement;
    /** The visitor started turning the globe by hand. */
    onTurn: () => void;
    /** The globe was tapped: the pin under the finger, or else the place nearest to it. */
    onOpen: (place: Place) => void;
};

const LAND = "/assets/img/map/land.webp";
const LEAN = -0.36;
const PITCH = 0.3;
const HOME_LNG = 86;
/** Height above the ground at the end of a dive, in globe radii. */
const LOW = 0.9;
const DIVE_SECONDS = 1.5;
const { clamp, degToRad, lerp } = THREE.MathUtils;

const onGlobe = ({ lat, lng }: Place, r = 1) => {
    const a = degToRad(lat);
    const o = degToRad(lng);
    return new THREE.Vector3(Math.cos(o) * Math.cos(a), Math.sin(a), -Math.sin(o) * Math.cos(a)).multiplyScalar(r);
};
/** Turn of the globe that brings a longitude to the front. */
const facing = (lng: number) => -degToRad(90 + lng);

/** Shadows that are crisp at the foot of an object and soften with distance. */
const withSoftShadow = <M extends THREE.Material>(material: M): M => {
    material.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace("#include <shadowmap_pars_fragment>", softShadow(false));
    };
    return material;
};

/** Route: a thin raised line with a light that travels from Salem outwards. */
const routeMaterial = (offset: number, time: { value: number }, base: { value: THREE.Color }, fade: { value: number }) =>
    new THREE.ShaderMaterial({
        uniforms: { time, base, fade, offset: { value: offset }, strong: { value: 0 } },
        transparent: true,
        depthWrite: false,
        vertexShader: "varying float along; void main() { along = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: /* glsl */ `
            varying float along;
            uniform float time, offset, strong, fade;
            uniform vec3 base;
            void main() {
                float behind = fract(time * 0.22 + offset) * 1.5 - along;
                float light = behind > 0.0 ? exp(-behind * 9.0) : 0.0;
                gl_FragColor = vec4(mix(base, vec3(1.0, 0.78, 0.3), max(light, strong)), clamp(0.6 + light + strong, 0.0, 1.0) * fade);
            }`,
    });

const routeCurve = (from: Place, to: Place) => {
    const a = onGlobe(from);
    const b = onGlobe(to);
    const angle = a.angleTo(b);
    const lift = 0.03 + angle * 0.1;
    const points = Array.from({ length: 41 }, (_, i) => {
        const t = i / 40;
        const p = a.clone().multiplyScalar(Math.sin((1 - t) * angle)).addScaledVector(b, Math.sin(t * angle)).normalize();
        return p.multiplyScalar(1.012 + Math.sin(t * Math.PI) * lift);
    });
    return new THREE.CatmullRomCurve3(points);
};

/**
 * A desk globe on a brass stand, in the same studio light as the home hero. It sways
 * gently around Salem, can be turned by hand, and turns to a place when one is chosen.
 */
export const createGlobeScene = (canvas: HTMLCanvasElement, options: Options): GlobeScene => {
    const { reducedMotion, hubLabel, placeLabel, onTurn, onOpen } = options;
    const { renderer, scene, dispose } = createStudio(canvas);
    const camera = new THREE.PerspectiveCamera(24, 1, 0.2, 30);
    const time = { value: 0 };

    const axis = new THREE.Group();
    axis.rotation.z = LEAN;
    const globe = new THREE.Group();
    axis.add(globe);
    scene.add(axis);

    const height = new THREE.TextureLoader().load(LAND, () => wake());
    height.wrapS = THREE.RepeatWrapping;
    height.anisotropy = 8;
    const paint = earthMaterial(height);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 80), paint.material);
    ball.castShadow = true;
    globe.add(ball);
    const sunFrom = new THREE.Vector3(-2, 10, 3.6);
    const clouds = cloudMaterial(time, sunFrom.clone().normalize());
    const sky = new THREE.Mesh(new THREE.SphereGeometry(1.009, 96, 64), clouds.material);
    globe.add(sky);

    // Painted at first; the real Earth fades in when NASA's picture has arrived
    let gone = false;
    let real = 0;
    let realTo = 0;
    const setReal = (v: number) => {
        real = v;
        paint.setReal(v);
    };
    loadEarth(canvas.clientWidth < 768, () => gone)
        .then((day) => {
            if (gone) return day.dispose();
            paint.uniforms.day.value = day;
            realTo = 1;
            if (reducedMotion) setReal(1);
            wake();
        })
        .catch((err) => console.warn("Earth picture unavailable, keeping the painted globe", err));

    /* ---------------------------------------------------------------- stand */
    const brass = withSoftShadow(new THREE.MeshStandardMaterial({ color: "#e3b566", metalness: 1, roughness: 0.24 }));
    const lacquer = withSoftShadow(new THREE.MeshPhysicalMaterial({ roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.15 }));
    const solid = (geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D) => {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = mesh.receiveShadow = true;
        parent.add(mesh);
        return mesh;
    };
    const RING = 1.11;
    const ring = solid(new THREE.TorusGeometry(RING, 0.026, 20, 120, Math.PI), brass, axis);
    ring.rotation.z = -Math.PI / 2;
    ring.scale.z = 1.9;
    [1, -1].forEach((s) => {
        solid(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 20), brass, axis).position.y = s * 1.06;
        solid(new THREE.SphereGeometry(0.048, 28, 20), brass, axis).position.y = s * (RING + 0.035);
    });
    /** Turned on a lathe; the profile is given from top to bottom. */
    const turned = (profile: [number, number][], material: THREE.Material) =>
        solid(new THREE.LatheGeometry(profile.reverse().map(([x, y]) => new THREE.Vector2(x, y)), 96), material, scene);
    const FLOOR = -1.62;
    turned([[0.034, -1.12], [0.05, -1.15], [0.03, -1.19], [0.03, -1.36], [0.055, -1.4], [0.09, -1.43], [0.1, -1.45]], brass);
    turned([[0, -1.44], [0.12, -1.445], [0.3, -1.475], [0.43, -1.51], [0.47, -1.535]], lacquer);
    turned([[0.47, -1.53], [0.495, -1.54], [0.5, -1.555], [0.495, -1.57], [0.47, -1.575]], brass);
    turned([[0.47, -1.57], [0.52, -1.58], [0.53, -1.6], [0.525, FLOOR], [0, FLOOR]], lacquer);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), withSoftShadow(new THREE.ShadowMaterial({ color: "#0b1030" })));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = FLOOR;
    floor.receiveShadow = true;
    scene.add(floor);

    /* ------------------------------------------------------ pins and routes */
    // The pins are flat pictures laid over the globe, measured in screen pixels
    const front = new THREE.Scene();
    const frontCamera = new THREE.OrthographicCamera(0, 1, 0, -1, 0, 1);
    const picture = new THREE.CanvasTexture(pinPicture());
    picture.colorSpace = THREE.SRGBColorSpace;
    picture.premultiplyAlpha = true;
    const pin = (place: Place) => {
        const material = new THREE.SpriteMaterial({ map: picture, premultipliedAlpha: true, depthTest: false, depthWrite: false, toneMapped: false });
        const sprite = new THREE.Sprite(material);
        sprite.center.set(0.5, 0);
        sprite.renderOrder = front.children.length;
        front.add(sprite);
        return { place, sprite, material, tip: onGlobe(place), grown: 1 };
    };
    const routeColor = { value: new THREE.Color() };
    const routeFade = { value: 1 };
    const hub = pin(HUB);
    const pins = PLACES.map(pin);
    const routes = PLACES.map((p, i) => {
        const m = routeMaterial((i * 0.37) % 1, time, routeColor, routeFade);
        const mesh = new THREE.Mesh(new THREE.TubeGeometry(routeCurve(HUB, p), 90, 0.0042, 8), m);
        mesh.renderOrder = 1;
        globe.add(mesh);
        return m;
    });

    /* ---------------------------------------------------------------- light */
    const key = sun("#fff1dc", 1024);
    key.position.copy(sunFrom);
    aimSun(key, 2.6, 0.13);
    const rim = new THREE.DirectionalLight("#6fb4ff", 0);
    rim.position.set(5, 2, -4);
    scene.add(key, key.target, rim);

    let night = options.dark ? 1 : 0;
    const applyNight = () => {
        const mix = (o: THREE.Color, day: string, dark: string) => o.set(day).lerp(new THREE.Color(dark), night);
        mix(paint.uniforms.water.value, "#3a55c4", "#22338f");
        mix(paint.uniforms.land.value, "#58a84c", "#4ea649");
        mix(lacquer.color, "#2c3f9c", "#1d2a72");
        // white lines would vanish against the light page
        mix(routeColor.value, "#f08a00", "#ffffff");
        mix(floor.material.color, "#0b1030", "#000000");
        clouds.uniforms.dim.value = lerp(1, 0.8, night);
        key.intensity = lerp(2.6, 1.9, night);
        rim.intensity = lerp(0.4, 2.6, night);
        scene.environmentIntensity = lerp(0.75, 0.5, night);
        floor.material.opacity = lerp(0.22, 0.55, night);
    };
    applyNight();

    /* --------------------------------------------------------------- motion */
    const home = facing(HOME_LNG);
    let yaw = home;
    let speed = 0;
    let goal: number | null = null;
    let chosen: Place | null = null;
    /** The visitor has turned the globe: leave it where they put it. */
    let held = false;
    let swayFrom = 0;
    let drag: { x: number; y: number; at: number; moved: boolean } | null = null;

    /** The flight down: 0 = whole globe, 1 = LOW above the place. */
    const dive = { at: 0, to: 0, from: 0, dir: new THREE.Vector3(0, 0, 1), done: () => {} };
    const HOME_LOOK = new THREE.Vector3(0, -0.2, 0);
    const homeAt = new THREE.Vector3();
    const north = new THREE.Vector3(0, 1, 0).applyEuler(axis.rotation);
    const look = new THREE.Vector3();
    const placeCamera = () => {
        const e = THREE.MathUtils.smootherstep(dive.at, 0, 1);
        const far = homeAt.length();
        camera.position.copy(homeAt).normalize().lerp(dive.dir, e).normalize().multiplyScalar(far * Math.pow((1 + LOW) / far, e));
        // the globe leans, a map does not: roll until north is up
        camera.up.set(0, 1, 0).lerp(north, e).normalize();
        camera.lookAt(look.copy(HOME_LOOK).multiplyScalar(1 - e));
        camera.updateMatrixWorld();
    };

    const nearest = (to: number) => to + Math.round((yaw - to) / (Math.PI * 2)) * Math.PI * 2;

    const spot = new THREE.Vector3();
    const outward = new THREE.Vector3();
    const toCamera = new THREE.Vector3();
    /** Where a pin is on the canvas, and how far it faces the camera (0 = on the edge or behind). */
    const onScreen = (p: { tip: THREE.Vector3 }) => {
        globe.localToWorld(spot.copy(p.tip));
        outward.copy(spot).normalize();
        const seen = THREE.MathUtils.smoothstep(outward.dot(toCamera.copy(camera.position).sub(spot).normalize()), 0.02, 0.16);
        spot.project(camera);
        return { x: ((spot.x + 1) / 2) * canvas.clientWidth, y: ((1 - spot.y) / 2) * canvas.clientHeight, seen };
    };

    const allPins = [hub, ...pins];
    let close = 0;
    const heightOf = (p: (typeof allPins)[number]) => pinOnGlobe(p === hub, close) * lerp(p.grown, 1, close);
    const placePins = (dt: number) => {
        hubLabel.style.opacity = placeLabel.style.opacity = "0";
        allPins.forEach((p) => {
            // the chosen pin grows a little, and settles back smoothly
            const to = p.place === chosen ? 1.3 : 1;
            p.grown = reducedMotion ? to : to + (p.grown - to) * Math.exp(-dt * 8);
            const at = onScreen(p);
            const height = heightOf(p);
            p.material.opacity = at.seen;
            p.sprite.visible = at.seen > 0.004;
            p.sprite.position.set(at.x, -at.y, 0);
            p.sprite.scale.setScalar(height * PIN_ROOM);
            const label = p.place === chosen ? placeLabel : p === hub && !chosen ? hubLabel : null;
            if (!label) return;
            label.style.opacity = (at.seen * (1 - THREE.MathUtils.smoothstep(dive.at, 0, 0.25))).toFixed(3);
            label.style.transform = `translate(${at.x.toFixed(1)}px, ${(at.y - height - 6).toFixed(1)}px) translate(-50%, -100%)`;
        });
    };

    const draw = (dt = 0) => {
        globe.rotation.y = yaw;
        globe.updateWorldMatrix(true, false);
        placeCamera();
        // up close the routes are out of sight, and the flight has passed through the clouds
        close = THREE.MathUtils.smoothstep(dive.at, 0.1, 1);
        routeFade.value = 1 - THREE.MathUtils.smoothstep(dive.at, 0.15, 0.7);
        const air = 1 - THREE.MathUtils.smoothstep(dive.at, 0.5, 0.95);
        paint.uniforms.air.value = air;
        clouds.uniforms.amount.value = 0.85 * real * air;
        sky.visible = clouds.uniforms.amount.value > 0.002;
        routes.forEach((m, i) => (m.uniforms.strong!.value = PLACES[i] === chosen ? 1 : 0));
        placePins(dt);
        renderer.render(scene, camera);
        renderer.autoClear = false;
        renderer.render(front, frontCamera);
        renderer.autoClear = true;
    };

    let raf = 0;
    let last = 0;
    let visible = false;
    const loop = (now: number) => {
        const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
        last = now;
        time.value += dt;
        if (real !== realTo) setReal(Math.min(realTo, real + dt / 1.2));
        if (dive.at !== dive.to) {
            dive.at = clamp(dive.at + (Math.sign(dive.to - dive.at) * dt) / DIVE_SECONDS, 0, 1);
            // the turn is over well before the ground is near
            if (dive.to === 1 && goal !== null) yaw = lerp(dive.from, goal, THREE.MathUtils.smootherstep(dive.at, 0, 0.75));
        }
        if (dive.to === 1) {
            // held over the place
        } else if (goal !== null) {
            yaw += (goal - yaw) * (1 - Math.exp(-dt * 4));
        } else if (held) {
            if (!drag) {
                yaw += speed * dt;
                speed *= Math.exp(-dt * 3);
            }
        } else {
            swayFrom += dt;
            const to = nearest(home + Math.sin(swayFrom * 0.35) * 0.22);
            yaw += (to - yaw) * (1 - Math.exp(-dt * 2));
        }
        draw(dt);
        if (dive.at === dive.to) {
            const { done } = dive;
            dive.done = () => {};
            done();
        }
        raf = requestAnimationFrame(loop);
    };
    /** Draw once when nothing is animating. */
    const wake = () => {
        if (!raf && canvas.clientWidth) draw();
    };
    const stop = () => {
        cancelAnimationFrame(raf);
        raf = 0;
    };

    const focus = (place: Place | null) => {
        chosen = place;
        if (place) {
            held = false;
            goal = nearest(facing(place.lng));
            if (reducedMotion) yaw = goal;
        } else goal = null;
        wake();
    };

    const diveTo = (place: Place, now = false) =>
        new Promise<void>((resolve) => {
            dive.done();
            chosen = place;
            held = false;
            speed = 0;
            drag = null;
            goal = nearest(facing(place.lng));
            dive.from = yaw;
            dive.to = 1;
            dive.dir.copy(onGlobe(place)).applyAxisAngle(new THREE.Vector3(0, 1, 0), goal).applyEuler(axis.rotation);
            if (now || reducedMotion) {
                yaw = goal;
                dive.at = 1;
                wake();
                resolve();
            } else dive.done = resolve;
        });
    const rise = () =>
        new Promise<void>((resolve) => {
            dive.done();
            dive.to = 0;
            if (reducedMotion) {
                dive.at = 0;
                wake();
                resolve();
            } else dive.done = resolve;
        });

    /* ------------------------------------------------------------ by hand */
    const ray = new THREE.Raycaster();
    const down = (e: PointerEvent) => {
        if (e.button !== 0 || dive.at > 0 || dive.to > 0) return;
        drag = { x: e.clientX, y: e.clientY, at: e.timeStamp, moved: false };
        canvas.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
        if (!drag) return;
        if (!drag.moved) {
            if (Math.abs(e.clientX - drag.x) < 5) return;
            drag.moved = held = true;
            goal = null;
            chosen = null;
            onTurn();
        }
        const turn = ((e.clientX - drag.x) / canvas.clientHeight) * 3;
        speed = clamp(turn / Math.max(0.008, (e.timeStamp - drag.at) / 1000), -2, 2);
        yaw += turn;
        Object.assign(drag, { x: e.clientX, at: e.timeStamp });
        wake();
    };
    const up = (e: PointerEvent) => {
        const was = drag;
        drag = null;
        if (!was || e.type === "pointercancel") return;
        if (was.moved) {
            if (e.timeStamp - was.at > 80) speed = 0;
            return;
        }
        const box = canvas.getBoundingClientRect();
        const hit = allPins
            .map((p) => ({ p, at: onScreen(p) }))
            .map(({ p, at }) => ({ p, d: at.seen > 0.3 ? Math.hypot(at.x - (e.clientX - box.left), at.y - heightOf(p) / 2 - (e.clientY - box.top)) : Infinity }))
            .sort((a, b) => a.d - b.d)[0]!;
        if (hit.d < 24) return onOpen(hit.p.place);
        ray.setFromCamera(new THREE.Vector2(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2), camera);
        const touched = ray.intersectObject(ball)[0];
        if (!touched) return;
        const at = globe.worldToLocal(touched.point.clone());
        onOpen(PLACES.reduce((a, b) => (onGlobe(b).distanceTo(at) < onGlobe(a).distanceTo(at) ? b : a), HUB));
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);

    const resize = () => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (!w || !h) return;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        const half = Math.tan(degToRad(camera.fov) / 2);
        const distance = Math.max(1.62 / half, 1.36 / (half * camera.aspect));
        homeAt.set(0, -0.2 + Math.sin(PITCH) * distance, Math.cos(PITCH) * distance);
        camera.updateProjectionMatrix();
        frontCamera.right = w;
        frontCamera.bottom = -h;
        frontCamera.updateProjectionMatrix();
        // only the pins move, and they cast no shadow, so one shadow picture is enough
        key.shadow.needsUpdate = true;
        draw();
    };

    return {
        resize,
        setVisible: (v) => {
            if (v === visible) return;
            visible = v;
            if (!v || reducedMotion) return stop();
            last = performance.now();
            raf = requestAnimationFrame(loop);
        },
        setDark: (dark) => {
            night = dark ? 1 : 0;
            applyNight();
            wake();
        },
        focus,
        dive: diveTo,
        rise,
        mapZoom: ({ lat }) => {
            // pixels per radian on the ground, for both cameras
            const focal = canvas.clientHeight / 2 / Math.tan(degToRad(camera.fov) / 2);
            return Math.log2(((focal / LOW) * 2 * Math.PI * Math.cos(degToRad(lat))) / 512);
        },
        dispose: () => {
            gone = true;
            stop();
            picture.dispose();
            allPins.forEach((p) => p.material.dispose());
            paint.uniforms.day.value?.dispose();
            canvas.removeEventListener("pointerdown", down);
            canvas.removeEventListener("pointermove", move);
            canvas.removeEventListener("pointerup", up);
            canvas.removeEventListener("pointercancel", up);
            height.dispose();
            dispose();
        },
    };
};
