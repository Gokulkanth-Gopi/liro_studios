import * as THREE from "three";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";
import type { MirrorUniforms } from "./mirror";
import { litSide, softShadow } from "./shadow";

/**
 * Procedural surfaces. Every pattern below is computed on the graphics card when the scene
 * starts (nothing is downloaded): a full set of PBR maps with colour, roughness, normal,
 * occlusion (dirt and shade in the hollows) and wear (raised edges rubbed smooth).
 * Materials ask for one with `finish()`; `createSurfaces().apply()` wires them all up, and
 * also adds the baked room light (see bake.ts) and soft shadows (see shadow.ts).
 */
const KINDS = ["wood", "planks", "plaster", "weave", "pile", "leather", "brushed", "smudge", "powder"] as const;
export type SurfaceKind = (typeof KINDS)[number];

type Finish = {
    kind: SurfaceKind;
    /** Pattern repeats per unit of the model. */
    scale: number;
    /** Strength of the relief, the colour variation and the roughness variation. */
    relief: number;
    tint: number;
    rough: number;
    /** Direction the grain runs in: 0 = x, 1 = y, 2 = z. */
    axis: 0 | 1 | 2;
    /** Give each object its own part of the pattern. Only for things that stand still. */
    vary: boolean;
};

const DEFAULTS: Record<SurfaceKind, Partial<Finish>> = {
    wood: { scale: 0.9, relief: 0.22, rough: 0.35, vary: true },
    planks: { scale: 0.42, relief: 0.3, rough: 0.4 },
    plaster: { scale: 1.1, relief: 0.06, tint: 0.7, rough: 0.2 },
    weave: { scale: 5, relief: 0.75, rough: 0.1 },
    pile: { scale: 2.6, relief: 0.9, rough: 0 },
    leather: { scale: 2.2, relief: 0.55, rough: 0.4 },
    brushed: { scale: 1.6, relief: 0.1, rough: 0.5 },
    smudge: { scale: 0.7, relief: 0.03, tint: 0.25, rough: 0.3 },
    powder: { scale: 3.5, relief: 0.2, rough: 0.2 },
};

export const finish = <M extends THREE.MeshStandardMaterial>(material: M, kind: SurfaceKind, options: Partial<Omit<Finish, "kind">> = {}): M => {
    material.userData.finish = { kind, scale: 1, relief: 0.3, tint: 1, rough: 0.3, axis: 0, vary: false, ...DEFAULTS[kind], ...options } satisfies Finish;
    return material;
};

const PATTERN = /* glsl */ `
    precision highp float;
    varying vec2 vUv;
    uniform float texel;

    float hash(vec2 p) {
        vec3 q = fract(vec3(p.xyx) * 0.1031);
        q += dot(q, q.yzx + 33.33);
        return fract((q.x + q.y) * q.z);
    }
    // value noise that repeats every "per" cells, so the tile has no seams
    float vn(vec2 uv, vec2 per) {
        vec2 p = uv * per, i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(mod(i, per)), b = hash(mod(i + vec2(1, 0), per));
        float c = hash(mod(i + vec2(0, 1), per)), d = hash(mod(i + vec2(1, 1), per));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }
    float fbm(vec2 uv, vec2 per) {
        float s = 0.0, a = 0.5;
        for (int i = 0; i < 5; i++) { s += a * vn(uv, per); per *= 2.0; a *= 0.5; }
        return s;
    }
    // distance to the nearest and second nearest cell centre
    vec2 cells(vec2 uv, float per) {
        vec2 p = uv * per, i = floor(p), f = fract(p);
        vec2 d = vec2(9.0);
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
            vec2 o = vec2(x, y), c = mod(i + o, per);
            float r = length(o + 0.15 + 0.7 * vec2(hash(c), hash(c + 71.7)) - f);
            d = r < d.x ? vec2(r, d.x) : vec2(d.x, min(d.y, r));
        }
        return d;
    }
    // grain runs along x. Returns tint, roughness, height
    vec3 timber(vec2 uv, float rings) {
        float warp = fbm(uv, vec2(2, 3));
        float ring = 0.5 + 0.5 * sin((uv.y * rings + warp * 2.6) * 6.28318);
        ring *= ring;
        float fibre = vn(uv, vec2(5, 150));
        float pore = smoothstep(0.62, 0.86, vn(uv + 0.37, vec2(11, 190)));
        float tint = 1.0 - 0.17 * ring - 0.13 * fibre - 0.2 * pore - 0.14 * vn(uv, vec2(1, 4));
        return vec3(tint, 0.4 + 0.25 * fibre + 0.3 * pore, 0.5 + 0.2 * fibre - 0.6 * pore - 0.12 * ring);
    }
    vec3 surf(vec2 uv) {
        #if KIND == 0
            return timber(uv, 7.0);
        #elif KIND == 1
            float rows = 12.0;
            float row = floor(uv.y * rows);
            float along = uv.x * 2.0 + hash(vec2(row, 3.0));
            float board = mod(floor(along), 2.0);
            float id = hash(vec2(row, board + 9.0));
            vec3 t = timber(fract(vec2(uv.x + id, uv.y + id * 0.7)), 9.0);
            vec2 e = vec2(fract(along) * 14.0, fract(uv.y * rows) * 1.0);
            float edge = min(min(e.x, 14.0 - e.x), min(e.y, 1.0 - e.y));
            float gap = smoothstep(0.0, 0.028, edge);
            t.x *= mix(0.42, 1.0, gap) * mix(0.8, 1.06, id);
            return vec3(t.x, mix(0.9, t.y + (id - 0.5) * 0.2, gap), t.z * 0.4 + smoothstep(0.0, 0.05, edge) * 1.6);
        #elif KIND == 2
            float n = fbm(uv, vec2(9));
            float pit = smoothstep(0.72, 0.9, vn(uv, vec2(46)));
            return vec3(0.93 + 0.1 * fbm(uv + 0.3, vec2(3)) - pit * 0.05, 0.35 + n * 0.5, n + 0.5 * vn(uv, vec2(90)) - pit * 0.5);
        #elif KIND == 3
            vec2 q = uv * 48.0, f = fract(q);
            float over = mod(floor(q.x) + floor(q.y), 2.0);
            float a = sin(f.x * 3.14159) * (0.55 + 0.45 * sin(f.y * 3.14159));
            float b = sin(f.y * 3.14159) * (0.55 + 0.45 * sin(f.x * 3.14159));
            float h = mix(max(a, b * 0.6), max(b, a * 0.6), over);
            float yarn = mix(hash(vec2(floor(q.x), 1.0)), hash(vec2(2.0, floor(q.y))), over);
            return vec3(0.66 + 0.26 * h + 0.1 * yarn - 0.08 * fbm(uv, vec2(4)), 0.5, h);
        #elif KIND == 4
            vec2 c = cells(uv, 44.0);
            float tuft = 1.0 - smoothstep(0.0, 0.75, c.x);
            return vec3(0.62 + 0.36 * tuft - 0.12 * fbm(uv, vec2(5)), 0.5, tuft + 0.3 * vn(uv, vec2(150)));
        #elif KIND == 5
            vec2 c = cells(uv + 0.012 * vn(uv, vec2(20)), 34.0);
            float crease = smoothstep(0.02, 0.34, c.y - c.x);
            return vec3(0.7 + 0.3 * crease, 0.75 - 0.4 * crease, crease * (1.0 - 0.35 * c.x) + 0.1 * vn(uv, vec2(120)));
        #elif KIND == 6
            float s = vn(uv, vec2(3, 220)) * 0.6 + vn(uv, vec2(7, 110)) * 0.4;
            return vec3(0.86 + 0.14 * s, s, s);
        #elif KIND == 7
            float s = fbm(uv, vec2(3));
            float wipe = smoothstep(0.55, 0.8, vn(uv + 0.2 * s, vec2(5, 9)));
            return vec3(0.96 + 0.06 * s, 0.25 + 0.5 * s + 0.25 * wipe, vn(uv, vec2(70)));
        #else
            float s = vn(uv, vec2(120)) * 0.7 + vn(uv, vec2(60)) * 0.3;
            return vec3(0.92 + 0.08 * s, 0.3 + 0.4 * s, s);
        #endif
    }
    void main() {
        vec3 s = surf(vUv);
        #ifdef CAVITY
            // how far this spot lies below, or stands above, what surrounds it
            float round = 0.0;
            for (int i = 0; i < 8; i++) {
                float a = float(i) * 0.785398, r = i % 2 == 0 ? 2.5 : 6.0;
                round += surf(vUv + vec2(cos(a), sin(a)) * r * texel).z;
            }
            float lift = (s.z - round / 8.0) * GAIN * 0.32;
            gl_FragColor = vec4(1.0 - clamp(-lift, 0.0, 0.85), clamp(lift, 0.0, 1.0), 0.0, 1.0);
            return;
        #endif
        vec2 slope = vec2(surf(vUv + vec2(texel, 0)).z, surf(vUv + vec2(0, texel)).z) - s.z;
        gl_FragColor = vec4(s.xy, 0.5 + 0.5 * clamp(slope * GAIN, -1.0, 1.0));
    }`;

/** How much a step of one texel counts, so all reliefs come out about equally strong. */
const GAIN: Record<SurfaceKind, number> = { wood: 3, planks: 3.5, plaster: 7, weave: 3, pile: 3, leather: 5, brushed: 2.5, smudge: 8, powder: 4 };

export type Surfaces = ReturnType<typeof createSurfaces>;

export const createSurfaces = (renderer: THREE.WebGLRenderer, small: boolean, steep = 0.3) => {
    const targets = new Map<string, THREE.WebGLRenderTarget>();
    const pattern = (kind: SurfaceKind, cavity = false) => {
        const known = targets.get(kind + cavity);
        if (known) return known.texture;
        const size = (kind === "planks" ? 2048 : 1024) * (small ? (kind === "planks" ? 0.5 : 0.25) : cavity ? 0.5 : 1);
        const target = new THREE.WebGLRenderTarget(size, size, {
            wrapS: THREE.RepeatWrapping,
            wrapT: THREE.RepeatWrapping,
            minFilter: THREE.LinearMipmapLinearFilter,
            generateMipmaps: true,
            depthBuffer: false,
            anisotropy: small ? 4 : 8,
        });
        // relief is measured in steps of the size it was tuned for, so more pixels only add detail
        const step = 1 / (kind === "planks" ? 1024 : small ? 256 : 512);
        const quad = new FullScreenQuad(
            new THREE.ShaderMaterial({
                defines: { KIND: KINDS.indexOf(kind), GAIN: GAIN[kind].toFixed(1), ...(cavity ? { CAVITY: "" } : {}) },
                uniforms: { texel: { value: step } },
                vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
                fragmentShader: PATTERN,
                depthTest: false,
                depthWrite: false,
                blending: THREE.NoBlending,
            })
        );
        renderer.setRenderTarget(target);
        quad.render(renderer);
        renderer.setRenderTarget(null);
        quad.material.dispose();
        quad.dispose();
        targets.set(kind + cavity, target);
        return target.texture;
    };

    /** Shared by every material: the baked light, and how strong it is now. */
    const light = {
        bakeMap: { value: null as THREE.Texture | null },
        /** 0 = everything stands in the open, 1 = the baked room light. */
        bakeMix: { value: 1 },
        skyLight: { value: new THREE.Color() },
        bounceLight: { value: new THREE.Color() },
    };

    const wire = (m: THREE.MeshStandardMaterial) => {
        if (m.userData.wired) return;
        m.userData.wired = true;
        const f = m.userData.finish as Finish | undefined;
        const grain = f && {
            grainMap: { value: pattern(f.kind) },
            ...(small ? {} : { cavityMap: { value: pattern(f.kind, true) } }),
            grainScale: { value: f.scale },
            grainAmount: { value: new THREE.Vector3(f.relief, f.tint, f.rough) },
            grainAxis: { value: f.axis },
            grainVary: { value: f.vary ? 1 : 0 },
        };
        const mirror = m.userData.mirror as MirrorUniforms | undefined;
        // a faint lacquer layer costs as much as a strong one: fold it into the surface itself
        const lacquer = m as THREE.MeshPhysicalMaterial;
        if (lacquer.clearcoat > 0 && lacquer.clearcoat < 0.4) {
            m.roughness *= 1 - lacquer.clearcoat * 0.4;
            lacquer.clearcoat = 0;
        }
        m.customProgramCacheKey = () => `liro-${f ? "grain" : "plain"}-${mirror ? "mirror" : ""}-${small}`;
        m.onBeforeCompile = (shader) => {
            Object.assign(shader.uniforms, light, grain, mirror);
            shader.defines = { ...shader.defines, ...(f ? { GRAIN: "", ...(small ? {} : { CAVITY: "" }) } : {}), ...(mirror ? { MIRROR: "" } : {}) };
            shader.vertexShader = shader.vertexShader
                .replace(
                    "#include <common>",
                    /* glsl */ `#include <common>
                    attribute float bakeId;
                    uniform highp sampler2D bakeMap;
                    uniform float bakeMix;
                    varying vec4 vBake;
                    #ifdef MIRROR
                        uniform mat4 mirrorMatrix;
                        varying vec4 vMirrorAt;
                    #endif
                    #ifdef GRAIN
                        uniform float grainScale;
                        uniform float grainVary;
                        varying vec3 vGrainAt;
                        varying vec3 vGrainN;
                    #endif`
                )
                .replace(
                    "#include <begin_vertex>",
                    /* glsl */ `#include <begin_vertex>
                    int id = int(bakeId + 0.5);
                    int wide = textureSize(bakeMap, 0).x;
                    vBake = mix(vec4(vec3(0.14), 0.86), texelFetch(bakeMap, ivec2(id % wide, id / wide), 0), id > 0 ? bakeMix : 0.0);
                    #ifdef MIRROR
                        vMirrorAt = mirrorMatrix * modelMatrix * vec4(position, 1.0);
                    #endif
                    #ifdef GRAIN
                        vGrainAt = position * grainScale + modelMatrix[3].xyz * grainVary * vec3(0.37, 0.53, 0.71);
                        vGrainN = normal;
                    #endif`
                );
            shader.fragmentShader = shader.fragmentShader
                .replace("#include <shadowmap_pars_fragment>", softShadow(small, steep))
                .replace(
                    "#include <common>",
                    /* glsl */ `#include <common>
                    uniform vec3 skyLight;
                    uniform vec3 bounceLight;
                    varying vec4 vBake;
                    #ifdef MIRROR
                        uniform sampler2D mirrorMap;
                        uniform float mirrorGain;
                        varying vec4 vMirrorAt;
                    #endif
                    #ifdef CAVITY
                        uniform sampler2D cavityMap;
                    #endif
                    #ifdef GRAIN
                        uniform sampler2D grainMap;
                        uniform vec3 grainAmount;
                        uniform int grainAxis;
                        uniform mat3 normalMatrix;
                        varying vec3 vGrainAt;
                        varying vec3 vGrainN;
                        vec3 turnGrain(vec3 v) { return grainAxis == 1 ? v.yxz : grainAxis == 2 ? v.zyx : v; }
                    #endif`
                )
                .replace(
                    "#include <color_fragment>",
                    /* glsl */ `#include <color_fragment>
                    #ifdef GRAIN
                        vec3 gp = turnGrain(vGrainAt);
                        vec3 gn = turnGrain(normalize(vGrainN));
                        vec3 gw = pow(abs(gn), vec3(6.0));
                        gw /= gw.x + gw.y + gw.z;
                        vec4 gx = texture2D(grainMap, gp.zy);
                        vec4 gy = texture2D(grainMap, gp.xz);
                        vec4 gz = texture2D(grainMap, gp.xy);
                        vec2 look = gx.xy * gw.x + gy.xy * gw.y + gz.xy * gw.z;
                        vec2 sx = gx.zw * 2.0 - 1.0, sy = gy.zw * 2.0 - 1.0, sz = gz.zw * 2.0 - 1.0;
                        vec3 slope = turnGrain(vec3(0.0, sx.y, sx.x) * gw.x + vec3(sy.x, 0.0, sy.y) * gw.y + vec3(sz.x, sz.y, 0.0) * gw.z);
                        diffuseColor.rgb *= mix(1.0, look.x, grainAmount.y);
                        float hollow = 1.0, worn = 0.0;
                        #ifdef CAVITY
                            vec2 cavity = texture2D(cavityMap, gp.zy).xy * gw.x + texture2D(cavityMap, gp.xz).xy * gw.y + texture2D(cavityMap, gp.xy).xy * gw.z;
                            float deep = min(grainAmount.x * 2.2, 1.0);
                            hollow = mix(1.0, cavity.x, deep);
                            worn = cavity.y * deep;
                            diffuseColor.rgb *= mix(1.0, hollow, 0.35) * (1.0 + worn * 0.12);
                        #endif
                    #endif`
                )
                .replace(
                    "#include <roughnessmap_fragment>",
                    /* glsl */ `#include <roughnessmap_fragment>
                    #ifdef GRAIN
                        roughnessFactor = clamp(roughnessFactor + (look.y - 0.5) * grainAmount.z + (1.0 - hollow) * 0.2 - worn * 0.18, 0.03, 1.0);
                    #endif`
                )
                .replace(
                    "#include <normal_fragment_maps>",
                    /* glsl */ `#include <normal_fragment_maps>
                    #ifdef GRAIN
                        normal = normalize(normal - normalize(normalMatrix * vec3(1.0, 0.0, 0.0)) * slope.x * grainAmount.x
                            - normalize(normalMatrix * vec3(0.0, 1.0, 0.0)) * slope.y * grainAmount.x
                            - normalize(normalMatrix * vec3(0.0, 0.0, 1.0)) * slope.z * grainAmount.x);
                    #endif`
                )
                .replace("#include <lights_fragment_begin>", litSide)
                .replace(
                    "#include <lights_fragment_maps>",
                    /* glsl */ `#include <lights_fragment_maps>
                    {
                        // at a silhouette the interpolated value can fall just below zero
                        float open = pow(clamp(vBake.a, 0.0, 1.0), 1.7);
                        #ifdef GRAIN
                            open *= hollow;
                        #endif
                        iblIrradiance *= open;
                        irradiance += skyLight * open + bounceLight * max(vBake.rgb, 0.0);
                        // reflections fade in corners too, more so on rough surfaces
                        float nv = saturate(dot(geometryNormal, geometryViewDir));
                        float shine = saturate(pow(nv + open, exp2(-16.0 * material.roughness - 1.0)) - 1.0 + open);
                        radiance *= shine;
                        #ifdef MIRROR
                        {
                            // ripples in the varnish bend the image, rough boards blur it
                            vec2 at = vMirrorAt.xy / vMirrorAt.w + slope.xz * vec2(0.012, 0.02);
                            float blur = 1.0 + 3.2 * material.roughness;
                            vec2 px = exp2(blur) / vec2(textureSize(mirrorMap, 0));
                            vec4 seen = textureLod(mirrorMap, at, blur) * 2.0;
                            seen += textureLod(mirrorMap, at + px * vec2(0.5, 0.2), blur) + textureLod(mirrorMap, at + px * vec2(-0.2, 0.5), blur);
                            seen += textureLod(mirrorMap, at + px * vec2(-0.5, -0.2), blur) + textureLod(mirrorMap, at + px * vec2(0.2, -0.5), blur);
                            seen /= 6.0;
                            radiance = mix(radiance, min(seen.rgb, vec3(6.0)) * mirrorGain, clamp(seen.a, 0.0, 1.0) * step(0.001, mirrorGain));
                        }
                        #endif
                        #ifdef USE_CLEARCOAT
                            clearcoatRadiance *= mix(shine, 1.0, 0.25);
                        #endif
                    }`
                );
        };
        m.needsUpdate = true;
    };

    return {
        light,
        /** Prepare every lit material below `root`. */
        apply: (root: THREE.Object3D) =>
            root.traverse((o) => {
                const material = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
                if (!material) return;
                (Array.isArray(material) ? material : [material]).forEach((m) => (m as THREE.MeshStandardMaterial).isMeshStandardMaterial && wire(m as THREE.MeshStandardMaterial));
            }),
        dispose: () => targets.forEach((t) => t.dispose()),
    };
};
