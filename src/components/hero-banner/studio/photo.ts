import * as THREE from "three";

/**
 * Material for the picture the studio camera takes. It shows the flat, ungraded shot;
 * everything left of `split` (0 to 1 across the picture) is shown graded.
 */
export const photoMaterial = (map: THREE.Texture) =>
    new THREE.ShaderMaterial({
        uniforms: { map: { value: map }, split: { value: 0 } },
        vertexShader: /* glsl */ `
            varying vec2 vUv;
            void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }`,
        fragmentShader: /* glsl */ `
            uniform sampler2D map;
            uniform float split;
            varying vec2 vUv;
            void main() {
                vec3 shot = texture2D(map, vUv).rgb;
                float l = dot(shot, vec3(0.2126, 0.7152, 0.0722));
                vec3 raw = mix(vec3(l), shot, 0.4) * vec3(0.72, 0.69, 0.64) + 0.075;
                float edge = distance(vUv, vec2(0.5));
                vec3 graded = max(mix(vec3(l), shot, 1.22), 0.0) * (1.08 - edge * edge * 0.5);
                gl_FragColor = vec4(mix(raw, graded, step(vUv.x, split)), 1.0);
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
            }`,
    });
