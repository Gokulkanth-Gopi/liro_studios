import * as THREE from "three";

/** NASA "Blue Marble" Earth pictures (public domain), served by NASA GIBS. */
const GIBS = "https://gibs.earthdata.nasa.gov/wmts";
const LAYER = "best/BlueMarble_ShadedRelief_Bathymetry/default";
export const EARTH_TILES = `${GIBS}/epsg3857/${LAYER}/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg`;

const TILE = 512;

/** The whole Earth as one picture, put together from tiles. Rejects if any part is missing. */
export const loadEarth = async (small: boolean, gone: () => boolean) => {
    const [level, cols, rows, width] = small ? [2, 5, 3, 2560] : [3, 10, 5, 5120];
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = width / 2;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("No 2D canvas");
    await Promise.all(
        Array.from({ length: cols * rows }, async (_, i) => {
            const x = i % cols;
            const y = Math.floor(i / cols);
            const answer = await fetch(`${GIBS}/epsg4326/${LAYER}/500m/${level}/${y}/${x}.jpeg`);
            if (!answer.ok) throw new Error(`Earth picture ${answer.status}`);
            const picture = await createImageBitmap(await answer.blob());
            if (!gone()) ctx.drawImage(picture, x * TILE, y * TILE);
            picture.close();
        })
    );
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.anisotropy = 8;
    return texture;
};

/**
 * The globe's surface. It starts as a painted globe (raised land from one height picture)
 * and turns into the real Earth once the NASA picture is here.
 */
export const earthMaterial = (height: THREE.Texture) => {
    const uniforms = {
        water: { value: new THREE.Color() },
        land: { value: new THREE.Color() },
        day: { value: null as THREE.Texture | null },
        real: { value: 0 },
        air: { value: 1 },
    };
    const material = new THREE.MeshPhysicalMaterial({ bumpMap: height, bumpScale: 0.024, clearcoat: 0.35, clearcoatRoughness: 0.25 });
    material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, uniforms);
        shader.fragmentShader = shader.fragmentShader
            .replace("void main() {", "uniform vec3 water, land;\nuniform sampler2D day;\nuniform float real, air;\nvoid main() {")
            .replace("#include <color_fragment>", /* glsl */ `
                float h = texture2D(bumpMap, vBumpMapUv).x;
                float onLand = smoothstep(0.4, 0.6, h);
                // painted globe: fine engraved lines every 15 degrees
                vec2 g = vBumpMapUv * vec2(24.0, 12.0);
                vec2 l = abs(fract(g - 0.5) - 0.5) / fwidth(g);
                float line = (1.0 - min(min(l.x, l.y), 1.0)) * 0.13;
                vec3 sea = mix(water, vec3(1.0), line) * (1.0 - 0.4 * smoothstep(0.02, 0.4, h));
                vec3 earth = texture2D(day, vBumpMapUv).rgb;
                diffuseColor.rgb = mix(mix(sea, land, onLand), earth * 1.5, real);`)
            .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(mix(0.3, 0.6, onLand), mix(0.42, 0.95, onLand), real);")
            // blue haze towards the edge, where you look through more air
            .replace("#include <opaque_fragment>", /* glsl */ `
                float edge = pow(1.0 - saturate(dot(normalize(vNormal), normalize(vViewPosition))), 3.6);
                outgoingLight = mix(outgoingLight, vec3(0.36, 0.62, 1.0), edge * 0.7 * real * air);
                #include <opaque_fragment>`);
    };
    /** 0 = painted, 1 = real. */
    const setReal = (v: number) => {
        uniforms.real.value = v;
        material.bumpScale = THREE.MathUtils.lerp(0.024, 0.002, v);
        material.clearcoat = THREE.MathUtils.lerp(0.35, 0.1, v);
    };
    return { material, uniforms, setReal };
};

/** Slowly drifting clouds, drawn from noise. */
export const cloudMaterial = (time: { value: number }, light: THREE.Vector3) => {
    const uniforms = { time, light: { value: light }, amount: { value: 0 }, dim: { value: 1 } };
    const material = new THREE.ShaderMaterial({
        uniforms,
        transparent: true,
        depthWrite: false,
        vertexShader: /* glsl */ `
            varying vec3 at, facing;
            void main() {
                at = position;
                facing = normalize(mat3(modelMatrix) * normal);
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }`,
        fragmentShader: /* glsl */ `
            varying vec3 at, facing;
            uniform float time, amount, dim;
            uniform vec3 light;
            float hash(vec3 p) {
                p = fract(p * 0.3183099 + 0.1);
                p *= 17.0;
                return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
            }
            float noise(vec3 p) {
                vec3 i = floor(p), f = fract(p);
                f = f * f * (3.0 - 2.0 * f);
                return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
                           mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
            }
            float fbm(vec3 p) {
                float s = 0.0, a = 0.5;
                for (int i = 0; i < 6; i++) { s += a * noise(p); p = p * 2.07 + 3.1; a *= 0.5; }
                return s;
            }
            void main() {
                float drift = time * 0.006;
                vec3 p = vec3(at.x * cos(drift) - at.z * sin(drift), at.y, at.x * sin(drift) + at.z * cos(drift));
                // weather runs in bands along the latitudes, bent into swirls
                p *= vec3(2.6, 4.4, 2.6);
                vec3 bend = vec3(fbm(p + 4.0), fbm(p + 9.0), fbm(p + 14.0)) - 0.5;
                float c = smoothstep(0.52, 0.8, fbm(p + bend * 2.6));
                float day = smoothstep(-0.25, 0.7, dot(normalize(facing), light));
                gl_FragColor = vec4(vec3(mix(0.45, 1.0, day)) * dim, c * amount);
            }`,
    });
    return { material, uniforms };
};
