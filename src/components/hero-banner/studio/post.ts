import * as THREE from "three";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";

/**
 * Everything that happens to the picture after the scene is drawn: light beams through the
 * dusty air, glow around whatever shines, tone mapping and the colour grade.
 *
 * The scene is drawn in high dynamic range, so lamps are truly brighter than a white wall and
 * only they glow. The canvas stays see-through: CSS still paints the backdrop, and glow that
 * spills past the room is added on top of it.
 */
export type Beam = { at: THREE.Vector3; to: THREE.Vector3; color: string; power: number; reach: number; /** cosine of the half angle */ spread: number; /** the light fades in over this distance, so no source is seen */ from?: number };

const BEAMS = 4;
const LEVELS = 5;

const VERTEX = "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
const pass = (uniforms: Record<string, THREE.IUniform>, fragmentShader: string, extra: THREE.ShaderMaterialParameters = {}) =>
    new FullScreenQuad(new THREE.ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader, depthTest: false, depthWrite: false, blending: THREE.NoBlending, ...extra })) as FullScreenQuad & { material: THREE.ShaderMaterial };

const AIR = (steps: number) => /* glsl */ `
    precision highp float;
    #include <packing>
    varying vec2 vUv;
    uniform sampler2D depthMap, sunMap;
    uniform mat4 unproject, sunMatrix;
    uniform vec3 eye, sunColor, boxMin, boxMax;
    uniform vec3 beamAt[${BEAMS}], beamDir[${BEAMS}], beamColor[${BEAMS}];
    uniform vec3 beamShape[${BEAMS}]; // reach, spread, where it starts
    uniform float time;

    float hash(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
    float dust(vec3 p) {
        vec3 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        vec2 e = vec2(0.0, 1.0);
        return mix(mix(mix(hash(i), hash(i + e.yxx), f.x), mix(hash(i + e.xyx), hash(i + e.yyx), f.x), f.y),
                   mix(mix(hash(i + e.xxy), hash(i + e.yxy), f.x), mix(hash(i + e.xyy), hash(i + e.yyy), f.x), f.y), f.z);
    }
    void main() {
        float depth = texture2D(depthMap, vUv).x;
        vec4 far = unproject * vec4(vUv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
        vec3 ray = far.xyz / far.w - eye;
        float end = length(ray);
        ray /= end;
        float turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        vec3 air = vec3(0.0);

        for (int b = 0; b < ${BEAMS}; b++) {
            float reach = beamShape[b].x, spread = beamShape[b].y;
            if (dot(beamColor[b], vec3(1.0)) < 0.001) continue;
            // march only through the ball that holds this beam
            float r = reach * 0.75;
            vec3 o = eye - (beamAt[b] + beamDir[b] * reach * 0.5);
            float h = dot(o, ray), c = h * h - dot(o, o) + r * r;
            if (c <= 0.0) continue;
            float t0 = max(-h - sqrt(c), 0.0), t1 = min(-h + sqrt(c), end);
            if (t1 <= t0) continue;
            float gap = (t1 - t0) / ${steps}.0, sum = 0.0;
            for (int i = 0; i < ${steps}; i++) {
                vec3 p = eye + ray * (t0 + (float(i) + turn) * gap);
                vec3 v = p - beamAt[b];
                float d = length(v);
                float inside = smoothstep(spread, mix(spread, 1.0, 0.55), dot(v, beamDir[b]) / d);
                float fade = (1.0 - smoothstep(0.35, 1.0, d / reach)) * smoothstep(0.0, beamShape[b].z, d);
                sum += inside * fade / (0.25 + d * d) * (0.55 + 0.9 * dust(p * 3.2 + vec3(0.0, -time * 0.06, time * 0.04)));
            }
            air += beamColor[b] * sum * gap;
        }
        #ifdef SUN
            if (dot(sunColor, vec3(1.0)) > 0.001) {
                vec3 a = (boxMin - eye) / ray, c = (boxMax - eye) / ray;
                vec3 lo = min(a, c), hi = max(a, c);
                float t0 = max(max(lo.x, lo.y), max(lo.z, 0.0)), t1 = min(min(hi.x, hi.y), min(hi.z, end));
                if (t1 > t0) {
                    float gap = (t1 - t0) / ${steps * 2}.0, sum = 0.0;
                    for (int i = 0; i < ${steps * 2}; i++) {
                        vec3 p = eye + ray * (t0 + (float(i) + turn) * gap);
                        vec4 s = sunMatrix * vec4(p, 1.0);
                        s.xyz /= s.w;
                        float lit = step(s.z - 0.002, unpackRGBAToDepth(texture2D(sunMap, s.xy)));
                        // broken up as if by leaves outside, which is what makes separate rays
                        float gobo = smoothstep(0.48, 0.72, dust(vec3(s.xy * vec2(15.0, 9.0), 4.0)));
                        vec3 q = (p - boxMin) / (boxMax - boxMin);
                        vec3 rim = smoothstep(vec3(0.0), vec3(0.18), q) * smoothstep(vec3(0.0), vec3(0.18, 0.4, 0.18), 1.0 - q);
                        sum += lit * gobo * rim.x * rim.y * rim.z;
                    }
                    air += sunColor * sum * gap;
                }
            }
        #endif
        gl_FragColor = vec4(air, 1.0);
    }`;

const SPLIT = /* glsl */ `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D map;
    uniform vec2 texel;
    uniform float floorAt;
    // averaging by brightness keeps a single hot pixel from flickering
    vec4 tap(vec2 o) {
        vec3 c = min(texture2D(map, vUv + o * texel).rgb, vec3(12.0));
        float l = max(c.r, max(c.g, c.b));
        float soft = clamp(l - floorAt + 0.25, 0.0, 0.5);
        c *= max(soft * soft, l - floorAt) / max(l, 0.0001);
        return vec4(c, 1.0) / (1.0 + max(c.r, max(c.g, c.b)));
    }
    void main() {
        vec4 s = tap(vec2(-1.0)) + tap(vec2(1.0, -1.0)) + tap(vec2(-1.0, 1.0)) + tap(vec2(1.0));
        gl_FragColor = vec4(s.rgb / s.a, 1.0);
    }`;

const DOWN = /* glsl */ `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D map;
    uniform vec2 texel;
    void main() {
        vec3 s = texture2D(map, vUv).rgb * 4.0;
        s += texture2D(map, vUv + texel).rgb + texture2D(map, vUv - texel).rgb;
        s += texture2D(map, vUv + texel * vec2(1.0, -1.0)).rgb + texture2D(map, vUv + texel * vec2(-1.0, 1.0)).rgb;
        gl_FragColor = vec4(s / 8.0, 1.0);
    }`;

const UP = /* glsl */ `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D map;
    uniform vec2 texel;
    void main() {
        vec3 s = vec3(0.0);
        for (int i = 0; i < 4; i++) {
            float a = float(i) * 1.570796;
            s += texture2D(map, vUv + vec2(cos(a), sin(a)) * texel * 2.0).rgb;
            s += texture2D(map, vUv + vec2(cos(a + 0.785398), sin(a + 0.785398)) * texel * 1.414).rgb * 2.0;
        }
        gl_FragColor = vec4(s / 12.0, 1.0);
    }`;

const FINAL = /* glsl */ `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D map, glow, air;
    uniform vec2 airTexel;
    uniform float glowPower, night, fadeEdge;
    void main() {
        vec4 shot = texture2D(map, vUv);
        // the beams are drawn small with a grain per pixel; four taps smooth it out
        vec3 haze = vec3(0.0);
        for (int x = 0; x < 4; x++) for (int y = 0; y < 4; y++) haze += texture2D(air, vUv + (vec2(x, y) - 1.5) * airTexel).rgb;
        vec3 light = texture2D(glow, vUv).rgb * glowPower + haze / 16.0;

        float solid = clamp(shot.a, 0.0, 1.0);
        vec3 c = shot.rgb / max(solid, 0.0001) * step(0.0001, solid) + light;
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        c = gl_FragColor.rgb;

        // the grade: cool shadows, warm highlights, a gentle S-curve
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        vec3 shade = mix(vec3(0.985, 0.995, 1.03), vec3(0.93, 0.98, 1.09), night);
        vec3 shine = mix(vec3(1.022, 1.004, 0.975), vec3(1.06, 1.0, 0.92), night);
        vec3 graded = c * mix(shade, shine, smoothstep(0.02, 0.6, l));
        graded = mix(vec3(l), graded, mix(1.05, 1.0, night));
        vec3 g = sqrt(clamp(graded, 0.0, 1.0));
        g = mix(g, g * g * (3.0 - 2.0 * g), mix(0.14, 0.08, night));
        c = g * g;

        gl_FragColor = vec4(max(c, 0.0), 1.0);
        #include <colorspace_fragment>
        // half a step of noise hides banding in the soft gradients
        float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5;
        // light that falls outside the scene: added to the page behind the canvas
        vec3 spill = light / (1.0 + light);
        spill = mix(spill * 12.92, 1.055 * pow(max(spill, 0.0001), vec3(0.4167)) - 0.055, step(0.0031308, spill));
        vec2 rim = min(vUv, 1.0 - vUv);
        if (fadeEdge > 0.0) spill *= smoothstep(0.0, fadeEdge, rim.x) * smoothstep(0.0, fadeEdge, rim.y);
        gl_FragColor = vec4((gl_FragColor.rgb + n / 255.0) * solid + spill * (1.0 - solid) * 0.6, solid);
    }`;

export const createPost = (renderer: THREE.WebGLRenderer, small: boolean, sun: THREE.DirectionalLight) => {
    const soft = { type: THREE.HalfFloatType, depthBuffer: false };
    const main = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
    const air = new THREE.WebGLRenderTarget(4, 4, soft);
    const levels = Array.from({ length: LEVELS }, () => new THREE.WebGLRenderTarget(4, 4, soft));

    const vectors = () => Array.from({ length: BEAMS }, () => new THREE.Vector3());
    const airPass = pass({
        depthMap: { value: main.depthTexture }, sunMap: { value: null }, sunMatrix: { value: sun.shadow.matrix },
        unproject: { value: new THREE.Matrix4() }, eye: { value: new THREE.Vector3() }, time: { value: 0 },
        sunColor: { value: new THREE.Color(0) }, boxMin: { value: new THREE.Vector3() }, boxMax: { value: new THREE.Vector3() },
        beamAt: { value: vectors() }, beamDir: { value: vectors() }, beamColor: { value: vectors() }, beamShape: { value: vectors() },
    }, AIR(small ? 8 : 10), { defines: small ? {} : { SUN: "" } });
    const split = pass({ map: { value: main.texture }, texel: { value: new THREE.Vector2() }, floorAt: { value: 1 } }, SPLIT);
    const down = pass({ map: { value: null }, texel: { value: new THREE.Vector2() } }, DOWN);
    const up = pass({ map: { value: null }, texel: { value: new THREE.Vector2() } }, UP, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
    const final = pass({
        map: { value: main.texture }, glow: { value: levels[0]!.texture }, air: { value: air.texture }, airTexel: { value: new THREE.Vector2() },
        glowPower: { value: 0 }, night: { value: 0 }, fadeEdge: { value: 0 },
    }, FINAL);
    const u = airPass.material.uniforms as Record<string, THREE.IUniform>;
    const tint = new THREE.Color();

    return {
        /** Build the shaders in the background, so the first picture does not wait for them. */
        warm: async () => {
            const view = new THREE.OrthographicCamera();
            const build = (list: { material: THREE.ShaderMaterial }[], into: THREE.WebGLRenderTarget | null) => {
                const stage = new THREE.Scene();
                list.forEach((q) => stage.add(new THREE.Mesh(sheet, q.material)));
                renderer.setRenderTarget(into);
                const done = renderer.compileAsync(stage, view);
                renderer.setRenderTarget(null);
                return done;
            };
            const sheet = new THREE.PlaneGeometry(2, 2);
            await Promise.all([build([airPass, split, down, up], air), build([final], null)]).catch(() => {});
            sheet.dispose();
        },
        /** Draw the scene into this. */
        target: main,
        setSize: (w: number, h: number) => {
            main.setSize(w, h);
            const share = small ? 3 : 2;
            air.setSize(Math.ceil(w / share), Math.ceil(h / share));
            (final.material.uniforms.airTexel!.value as THREE.Vector2).set(1 / air.width, 1 / air.height);
            levels.forEach((t, i) => t.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1))));
        },
        /** Beams of light for the scene on show, and the space the sun's rays are seen in. */
        light: (beams: Beam[], sunRays: { color: THREE.Color; min: THREE.Vector3; max: THREE.Vector3 } | null, strength: number) => {
            for (let i = 0; i < BEAMS; i++) {
                const b = beams[i];
                const color = u.beamColor!.value[i] as THREE.Vector3;
                if (!b || strength <= 0) {
                    color.set(0, 0, 0);
                    continue;
                }
                tint.set(b.color).multiplyScalar(b.power * strength);
                color.set(tint.r, tint.g, tint.b);
                (u.beamAt!.value[i] as THREE.Vector3).copy(b.at);
                (u.beamDir!.value[i] as THREE.Vector3).copy(b.to);
                (u.beamShape!.value[i] as THREE.Vector3).set(b.reach, b.spread, b.from ?? 0.01);
            }
            (u.sunColor!.value as THREE.Color).setRGB(0, 0, 0);
            if (sunRays) {
                (u.sunColor!.value as THREE.Color).copy(sunRays.color);
                (u.boxMin!.value as THREE.Vector3).copy(sunRays.min);
                (u.boxMax!.value as THREE.Vector3).copy(sunRays.max);
            }
        },
        render: (camera: THREE.PerspectiveCamera, time: number, look: { night: number; glow: number; floorAt: number; /** light around the scene dies out towards the canvas edge */ fadeEdge?: number }) => {
            const { autoClear } = renderer;
            renderer.autoClear = false;
            (u.unproject!.value as THREE.Matrix4).multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
            (u.eye!.value as THREE.Vector3).setFromMatrixPosition(camera.matrixWorld);
            u.time!.value = time;
            u.sunMap!.value = sun.shadow.map?.texture ?? null;
            renderer.setRenderTarget(air);
            airPass.render(renderer);

            const texel = (q: typeof down, t: THREE.WebGLRenderTarget, by: number) => (q.material.uniforms.texel!.value as THREE.Vector2).set(by / t.width, by / t.height);
            split.material.uniforms.floorAt!.value = look.floorAt;
            texel(split, main, 1);
            renderer.setRenderTarget(levels[0]!);
            split.render(renderer);
            for (let i = 1; i < LEVELS; i++) {
                down.material.uniforms.map!.value = levels[i - 1]!.texture;
                texel(down, levels[i - 1]!, 1);
                renderer.setRenderTarget(levels[i]!);
                down.render(renderer);
            }
            for (let i = LEVELS - 1; i > 0; i--) {
                up.material.uniforms.map!.value = levels[i]!.texture;
                texel(up, levels[i]!, 1);
                renderer.setRenderTarget(levels[i - 1]!);
                up.render(renderer);
            }
            final.material.uniforms.glowPower!.value = look.glow / LEVELS;
            final.material.uniforms.night!.value = look.night;
            final.material.uniforms.fadeEdge!.value = look.fadeEdge ?? 0;
            renderer.setRenderTarget(null);
            final.render(renderer);
            renderer.autoClear = autoClear;
        },
        dispose: () => {
            main.depthTexture?.dispose();
            [main, air, ...levels].forEach((t) => t.dispose());
            [airPass, split, down, up, final].forEach((q) => {
                q.material.dispose();
                q.dispose();
            });
        },
    };
};
