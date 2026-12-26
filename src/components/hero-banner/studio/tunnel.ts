import * as THREE from "three";
import { drawing, label } from "./draw";
import { BRAND, box, mesh, plastic } from "./models";
import { finish } from "./surface";

/** Where the sensor sits, and how big the picture on it is (3:2). */
export const SENSOR = { z: -27, w: 3, h: 2 };
const RADIUS = 2.3;
const FRONT = 3;
const IRIS_Z = -10.5;
const BLADES = 9;

/** Biconvex lens element lying across z. */
const element = (r: number, bulge: number) => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 20; i++) pts.push(new THREE.Vector2((i / 20) * r + 0.0001, -(0.05 + bulge * (1 - (i / 20) ** 2))));
    for (let i = 20; i >= 0; i--) pts.push(new THREE.Vector2((i / 20) * r + 0.0001, 0.05 + bulge * (1 - (i / 20) ** 2)));
    return new THREE.LatheGeometry(pts, 80).rotateX(Math.PI / 2);
};

const bladeShape = () => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.42);
    s.quadraticCurveTo(1.3, -0.5, 2.55, -0.05);
    s.quadraticCurveTo(2.6, 0.25, 2.35, 0.42);
    s.quadraticCurveTo(1.2, 0.2, 0, 0.5);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 20 });
};

/** Inside of the lens: a ribbed barrel, glass elements, an iris that opens, then the sensor. */
export const buildTunnel = (photo: THREE.Material) => {
    const root = new THREE.Group();
    const add = (m: THREE.Mesh) => {
        m.castShadow = false;
        m.receiveShadow = false;
        root.add(m);
        return m;
    };
    const length = FRONT - SENSOR.z + 1;

    const wall = finish(new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.35, side: THREE.BackSide }), "powder", { scale: 0.8, relief: 0.14 });
    add(mesh(new THREE.CylinderGeometry(RADIUS, RADIUS, length, 96, 1, true).rotateX(Math.PI / 2), wall, 0, 0, FRONT - length / 2));

    // stepped rings: a repeating run of brand colours between plain ribs
    const tints = [BRAND.indigo, BRAND.blue, BRAND.sky, BRAND.green];
    const spots: number[][] = tints.map(() => []);
    const plain: number[] = [];
    for (let i = 0; i < 52; i++) {
        const z = FRONT - 0.6 - i * 0.56;
        if (i % 4 === 0) spots[(i / 4) % 4]!.push(z);
        else plain.push(z);
    }
    const ribMat = new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2 });
    const rings = (geometry: THREE.BufferGeometry, material: THREE.Material, zs: number[]) => {
        const m = new THREE.InstancedMesh(geometry, material, zs.length);
        const at = new THREE.Matrix4();
        zs.forEach((z, i) => m.setMatrixAt(i, at.makeTranslation(0, 0, z)));
        m.frustumCulled = false;
        root.add(m);
    };
    rings(new THREE.TorusGeometry(RADIUS - 0.03, 0.05, 12, 96), ribMat, plain);
    tints.forEach((c, i) => rings(new THREE.TorusGeometry(RADIUS - 0.06, 0.13, 18, 96), plastic(c, { clearcoat: 1 }), spots[i]!));
    const glow = new THREE.MeshBasicMaterial({ color: "#ffffff" });
    rings(new THREE.TorusGeometry(RADIUS - 0.13, 0.016, 8, 96), glow, Array.from({ length: 9 }, (_, i) => FRONT - 2 - i * 3.36));

    // engraved scale running round the barrel
    const scaleMap = drawing(2048, 128, (c) => {
        c.fillStyle = "#ffffff";
        c.font = "700 62px Inter, system-ui, sans-serif";
        c.textAlign = "center";
        c.textBaseline = "middle";
        ["1.4", "2", "2.8", "4", "5.6", "8", "11", "16"].forEach((t, i) => {
            c.fillText(t, 128 + i * 256, 64);
            for (let k = 0; k < 4; k++) c.fillRect(224 + i * 256 + k * 18, 40, 4, k === 0 ? 56 : 32);
        });
    });
    scaleMap.wrapS = THREE.RepeatWrapping;
    scaleMap.repeat.x = -1;
    const scaleMat = new THREE.MeshBasicMaterial({ map: scaleMap, transparent: true, side: THREE.BackSide, depthWrite: false });
    [-3.52, -14.7].forEach((z) => add(mesh(new THREE.CylinderGeometry(RADIUS - 0.02, RADIUS - 0.02, 0.44, 96, 1, true).rotateX(Math.PI / 2), scaleMat, 0, 0, z)));

    // glass elements
    const glass = (tint: string) =>
        new THREE.MeshPhysicalMaterial({ color: tint, roughness: 0.02, clearcoat: 1, clearcoatRoughness: 0, iridescence: 1, iridescenceIOR: 1.5, transparent: true, opacity: 0.2, depthWrite: false });
    ([[-1.2, 1.95, 0.5, BRAND.sky, BRAND.white], [-6.4, 1.8, 0.34, BRAND.leaf, BRAND.green], [-16.8, 1.8, 0.42, BRAND.blue, BRAND.white], [-21.6, 1.9, 0.3, BRAND.sky, BRAND.indigo]] as [number, number, number, string, string][]).forEach(
        ([z, r, bulge, tint, rim]) => {
            add(mesh(element(r, bulge), glass(tint), 0, 0, z));
            add(mesh(new THREE.TorusGeometry(r + 0.12, 0.15, 20, 96), plastic(rim, { clearcoat: 1 }), 0, 0, z));
        }
    );

    // iris
    const iris = new THREE.Group();
    const bladeMat = finish(new THREE.MeshStandardMaterial({ color: "#4a5ab8", metalness: 0.75, roughness: 0.34, side: THREE.DoubleSide }), "brushed", { scale: 0.5, relief: 0.16 });
    const blades = Array.from({ length: BLADES }, () => mesh(bladeShape(), bladeMat));
    iris.add(...blades);
    iris.position.z = IRIS_Z;
    root.add(iris);

    // dust caught in the light
    const DUST = 130;
    const dust = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 10, 8), glow, DUST);
    dust.frustumCulled = false;
    const m = new THREE.Matrix4();
    for (let i = 0; i < DUST; i++) {
        const a = i * 2.399;
        const r = 0.7 + ((i * 0.618) % 1) * 1.2;
        m.makeTranslation(Math.cos(a) * r, Math.sin(a) * r, FRONT - 1 - (i / DUST) * (length - 4));
        dust.setMatrixAt(i, m);
    }
    root.add(dust);

    // sensor: the picture on a board with gold contacts
    const board = plastic("#1c5f34", { roughness: 0.5 });
    const gold = new THREE.MeshStandardMaterial({ color: "#f1c869", metalness: 0.9, roughness: 0.25 });
    add(mesh(box(4.7, 4.7, 0.16, 0.05), board, 0, 0, SENSOR.z - 0.2));
    add(mesh(box(SENSOR.w + 0.34, SENSOR.h + 0.34, 0.14, 0.06), plastic(BRAND.ink), 0, 0, SENSOR.z - 0.09));
    const pins = new THREE.InstancedMesh(box(0.05, 0.16, 0.05, 0.015), gold, 56);
    for (let i = 0; i < 56; i++) {
        m.makeTranslation(-1.5 + (i % 28) * 0.111, (i < 28 ? 1 : -1) * 1.3, SENSOR.z - 0.08);
        pins.setMatrixAt(i, m);
    }
    root.add(pins);
    const picture = new THREE.Mesh(new THREE.PlaneGeometry(SENSOR.w, SENSOR.h), photo);
    picture.position.z = SENSOR.z;
    root.add(picture);
    const mark = label("LIRO  FULL FRAME", 0.13, "#eaffef");
    mark.position.set(0, -1.55, SENSOR.z - 0.11);
    root.add(mark);

    return {
        root,
        /** eyeZ: viewer's position along the barrel. */
        update: (eyeZ: number, time: number) => {
            const open = THREE.MathUtils.smoothstep(eyeZ, IRIS_Z + 1, IRIS_Z + 7.5);
            blades.forEach((b, i) => {
                const a = (i / BLADES) * Math.PI * 2 + time * 0.05;
                b.position.set(Math.cos(a) * 2.15, Math.sin(a) * 2.15, i * 0.026);
                b.rotation.z = a + Math.PI + 0.32 + open * 1.15;
            });
        },
        setNight: (n: number) => {
            wall.color.set("#dbe4fb").lerp(new THREE.Color("#141a45"), n);
            ribMat.color.set("#ffffff").lerp(new THREE.Color("#2a3478"), n);
            scaleMat.color.set(BRAND.indigo).lerp(new THREE.Color("#cfe0ff"), n);
            glow.color.set("#ffffff").lerp(new THREE.Color("#9fe9ff"), n);
        },
    };
};
