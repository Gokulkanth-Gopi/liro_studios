import * as THREE from "three";

/** Photo studio environment: soft light panels in a room that darkens towards the floor, for reflections with contrast. */
const buildEnvironment = (renderer: THREE.WebGLRenderer) => {
    const room = new THREE.Scene();
    room.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 20), new THREE.ShaderMaterial({
        side: THREE.BackSide,
        vertexShader: "varying vec3 at; void main() { at = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: "varying vec3 at; void main() { float up = normalize(at).y; gl_FragColor = vec4(mix(vec3(0.3, 0.28, 0.28), vec3(0.6, 0.64, 0.75), smoothstep(-0.5, 0.5, up)), 1.0); }",
    })));
    const panel = (w: number, h: number, power: number, at: [number, number, number], tint = "#ffffff") => {
        const m = new THREE.Mesh(
            new THREE.PlaneGeometry(w, h),
            new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(power), side: THREE.DoubleSide })
        );
        m.position.set(...at);
        m.lookAt(0, 0, 0);
        room.add(m);
    };
    panel(12, 8, 5, [-6, 11, 7]);
    panel(4, 14, 4, [13, 3, 4], "#dff3ff");
    panel(4, 14, 3, [-14, 2, 0], "#e9ffe2");
    panel(16, 3, 2.5, [0, 5, -14]);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const target = pmrem.fromScene(room, 0.02);
    pmrem.dispose();
    disposeTree(room);
    return target;
};

export const disposeTree = (root: THREE.Object3D) => {
    root.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        m.geometry.dispose();
        (Array.isArray(m.material) ? m.material : [m.material]).forEach((mat) => {
            (mat as THREE.MeshStandardMaterial).map?.dispose();
            (mat as THREE.MeshStandardMaterial).emissiveMap?.dispose();
            mat.dispose();
        });
    });
};

/** Renderer and environment. The canvas is transparent, so CSS paints the backdrop. */
export const createStudio = (canvas: HTMLCanvasElement, antialias = true) => {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias, alpha: true, powerPreference: "high-performance" });
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    const scene = new THREE.Scene();
    const env = buildEnvironment(renderer);
    scene.environment = env.texture;

    const dispose = () => {
        disposeTree(scene);
        env.dispose();
        scene.traverse((o) => {
            if ((o as THREE.Light).isLight) (o as THREE.DirectionalLight).dispose();
        });
        renderer.dispose();
    };
    return { renderer, scene, dispose };
};

const NEAR = 1;
const FAR = 34;

/** Shadow-casting sun. */
export const sun = (color: string, mapSize: number) => {
    const l = new THREE.DirectionalLight(color, 1);
    l.castShadow = true;
    l.shadow.mapSize.set(mapSize, mapSize);
    l.shadow.bias = -0.0006;
    l.shadow.normalBias = 0.012;
    l.shadow.autoUpdate = false;
    Object.assign(l.shadow.camera, { near: NEAR, far: FAR });
    return l;
};

/** Area the sun's shadow covers, and how wide the sun looks (tangent of its half angle). */
export const aimSun = (l: THREE.DirectionalLight, span: number, width: number) => {
    Object.assign(l.shadow.camera, { left: -span, right: span, top: span, bottom: -span });
    l.shadow.camera.updateProjectionMatrix();
    // read by the soft shadow shader (shadow.ts)
    l.shadow.radius = (width * (FAR - NEAR)) / (span * 2);
};
