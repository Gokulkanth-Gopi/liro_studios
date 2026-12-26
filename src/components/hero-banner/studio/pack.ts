import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { mesh } from "./models";

/** Patterns that follow a direction or differ per object, so their meshes must keep their own space. */
const OWN_SPACE = ["wood", "planks", "brushed"];

/**
 * Join the still meshes below `root` that share a material, so a piece made of many small
 * parts costs the graphics card a handful of draws. Only for things whose parts never move.
 */
export const pack = (root: THREE.Object3D) => {
    root.updateWorldMatrix(true, true);
    const home = root.matrixWorld.clone().invert();
    const groups = new Map<string, THREE.Mesh[]>();
    const size = new THREE.Vector3();
    const local = (m: THREE.Mesh) => new THREE.Matrix4().multiplyMatrices(home, m.matrixWorld);
    root.traverse((o) => {
        const m = o as THREE.Mesh;
        const mat = m.material as THREE.MeshStandardMaterial;
        if (!m.isMesh || (m as THREE.InstancedMesh).isInstancedMesh || !mat.isMeshStandardMaterial || mat.transparent || m.children.length) return;
        const kind = mat.userData.finish?.kind as string | undefined;
        if (kind && OWN_SPACE.includes(kind)) return;
        // a pattern would change size if the scale were baked in
        size.setFromMatrixScale(local(m));
        if (kind && kind !== "smudge" && Math.max(Math.abs(size.x - 1), Math.abs(size.y - 1), Math.abs(size.z - 1)) > 0.01) return;
        const key = [mat.uuid, m.castShadow, m.receiveShadow, !!m.geometry.index].join();
        groups.set(key, [...(groups.get(key) ?? []), m]);
    });
    groups.forEach((list) => {
        if (list.length < 2) return;
        const first = list[0]!;
        const mat = first.material as THREE.MeshStandardMaterial;
        const keep = ["position", "normal", ...(mat.map || mat.emissiveMap ? ["uv"] : []), ...(mat.vertexColors ? ["color"] : [])];
        if (list.some((m) => keep.some((k) => !m.geometry.getAttribute(k)))) return;
        const parts = list.map((m) => {
            const g = new THREE.BufferGeometry();
            keep.forEach((k) => g.setAttribute(k, m.geometry.getAttribute(k).clone()));
            if (m.geometry.index) g.setIndex(m.geometry.index.clone());
            return g.applyMatrix4(local(m));
        });
        const joined = mesh(mergeGeometries(parts), mat);
        joined.castShadow = first.castShadow;
        joined.receiveShadow = first.receiveShadow;
        list.forEach((m) => {
            m.removeFromParent();
            m.geometry.dispose();
        });
        root.add(joined);
    });
};
