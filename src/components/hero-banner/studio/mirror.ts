import * as THREE from "three";

/** Shared with the floor's material (see surface.ts). */
export type MirrorUniforms = { mirrorMap: THREE.IUniform; mirrorMatrix: THREE.IUniform<THREE.Matrix4>; mirrorGain: THREE.IUniform<number> };

/**
 * A true mirror image of the room for its varnished floor (the plane y = 0). The room is
 * drawn once more from below the floor; smaller copies of that picture (mipmaps) give the
 * blur, so the floor looks polished and not like glass.
 */
export const createMirror = (renderer: THREE.WebGLRenderer, scene: THREE.Scene, small: boolean) => {
    const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, samples: small ? 0 : 2 });
    const uniforms: MirrorUniforms = { mirrorMap: { value: target.texture }, mirrorMatrix: { value: new THREE.Matrix4() }, mirrorGain: { value: 0 } };
    const eye = new THREE.PerspectiveCamera();
    eye.matrixAutoUpdate = false;
    const at = new THREE.Vector3();
    const ahead = new THREE.Vector3();
    const up = new THREE.Vector3();
    const bias = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);

    return {
        uniforms,
        setSize: (w: number, h: number) => {
            const share = small ? 0.35 : 0.5;
            target.setSize(Math.max(2, Math.round(w * share)), Math.max(2, Math.round(h * share)));
        },
        /** `hide`: what would block the view from under the floor, or is not part of the room. */
        render: (camera: THREE.PerspectiveCamera, hide: THREE.Object3D[]) => {
            camera.updateMatrixWorld();
            const flip = (v: THREE.Vector3) => v.setY(-v.y);
            flip(at.setFromMatrixPosition(camera.matrixWorld));
            camera.getWorldDirection(ahead);
            flip(ahead).add(at);
            flip(up.setFromMatrixColumn(camera.matrixWorld, 1));
            eye.up.copy(up);
            eye.position.copy(at);
            eye.lookAt(ahead);
            eye.updateMatrix();
            eye.updateMatrixWorld(true);
            // seen from below, left and right swap, so an off-centre view leans the other way
            eye.projectionMatrix.copy(camera.projectionMatrix);
            eye.projectionMatrix.elements[8]! *= -1;
            eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
            uniforms.mirrorMatrix.value.copy(bias).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse);

            const shown = hide.filter((o) => o.visible);
            shown.forEach((o) => (o.visible = false));
            renderer.setRenderTarget(target);
            renderer.clear();
            renderer.render(scene, eye);
            renderer.setRenderTarget(null);
            shown.forEach((o) => (o.visible = true));
        },
        dispose: () => target.dispose(),
    };
};
