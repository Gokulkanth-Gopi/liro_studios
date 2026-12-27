import * as THREE from "three";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";
import { createPace } from "./pace";

const WIDTH = 1024;

type Batch = { positions: Float32Array; normals: Float32Array; colors: Float32Array; index: Uint32Array; count: number };

/** Gather every solid mesh below `roots` in world space, and number its vertices for the bake. */
const collect = async (roots: THREE.Object3D[], firstId: number, room: number, pace: () => Promise<void>): Promise<Batch> => {
    roots.forEach((r) => r.updateWorldMatrix(true, true));
    const parts: { mesh: THREE.Mesh; color: THREE.Color }[] = [];
    let vertices = 0;
    let indices = 0;
    const take = (o: THREE.Object3D) => {
        const m = o as THREE.Mesh;
        const mat = m.material as THREE.MeshStandardMaterial;
        if (!m.isMesh || (m as THREE.InstancedMesh).isInstancedMesh || !mat.isMeshStandardMaterial || mat.transparent) return;
        const g = m.geometry;
        const count = g.getAttribute("position").count;
        if (!g.getAttribute("normal") || vertices + count > room) return;
        vertices += count;
        indices += g.index ? g.index.count : count;
        parts.push({ mesh: m, color: mat.color.clone().multiplyScalar(mat.map ? 0.65 : 0.9) });
    };
    roots.forEach((r) => r.traverse(take));
    const batch: Batch = {
        positions: new Float32Array(vertices * 3),
        normals: new Float32Array(vertices * 3),
        colors: new Float32Array(vertices * 3),
        index: new Uint32Array(indices),
        count: vertices,
    };
    const { positions, normals, colors, index } = batch;
    const turn = new THREE.Matrix3();
    let at = 0;
    let ix = 0;
    for (const { mesh, color } of parts) {
        await pace();
        // geometry used twice needs its own numbers each time
        if (mesh.geometry.getAttribute("bakeId")) mesh.geometry = mesh.geometry.clone();
        const g = mesh.geometry;
        const p = g.getAttribute("position");
        const n = g.getAttribute("normal");
        const ids = new Float32Array(p.count);
        // Tens of thousands of points: plain numbers are many times faster here than vector objects
        const m = mesh.matrixWorld.elements;
        const t = turn.getNormalMatrix(mesh.matrixWorld).elements;
        for (let i = 0, k = at * 3; i < p.count; i++, k += 3) {
            const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
            positions[k] = m[0]! * x + m[4]! * y + m[8]! * z + m[12]!;
            positions[k + 1] = m[1]! * x + m[5]! * y + m[9]! * z + m[13]!;
            positions[k + 2] = m[2]! * x + m[6]! * y + m[10]! * z + m[14]!;
            const a = n.getX(i), b = n.getY(i), c = n.getZ(i);
            const nx = t[0]! * a + t[3]! * b + t[6]! * c;
            const ny = t[1]! * a + t[4]! * b + t[7]! * c;
            const nz = t[2]! * a + t[5]! * b + t[8]! * c;
            const long = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
            normals[k] = nx / long;
            normals[k + 1] = ny / long;
            normals[k + 2] = nz / long;
            colors[k] = color.r;
            colors[k + 1] = color.g;
            colors[k + 2] = color.b;
            ids[i] = firstId + at + i;
        }
        g.setAttribute("bakeId", new THREE.BufferAttribute(ids, 1));
        const own = g.index?.array;
        const total = own ? own.length : p.count;
        for (let i = 0; i < total; i++) index[ix++] = at + (own ? own[i]! : i);
        at += p.count;
    }
    return batch;
};

/**
 * Works out, for every vertex of a still scene, how much of the sky it sees and what colour
 * the surfaces around it throw back: the soft darkening in corners and under furniture, and
 * the tint a blue wall gives the floor beside it.
 *
 * The scene is drawn from many directions all around it; each drawing tells which vertices
 * are open to that direction and, for the rest, the colour of what is in the way.
 */
export const createBaker = (renderer: THREE.WebGLRenderer, small: boolean) => {
    const height = 1024;
    const result = new THREE.WebGLRenderTarget(WIDTH, height, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
    // number 0 means "not baked"
    let used = WIDTH;

    /** Works in small steps, and leaves the renderer as it found it after each one, so others can draw in between. */
    const bake = async (roots: THREE.Object3D[], directions: number) => {
        const pace = createPace();
        const batch = await collect(roots, used, WIDTH * height - used, pace);
        if (!batch.count) return;
        const rows = Math.ceil(batch.count / WIDTH);
        const firstRow = used / WIDTH;

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.BufferAttribute(batch.positions, 3));
        geometry.setAttribute("color", new THREE.BufferAttribute(batch.colors, 3));
        geometry.setIndex(new THREE.BufferAttribute(batch.index, 1));
        geometry.computeBoundingSphere();
        const { center, radius } = geometry.boundingSphere!;

        const lookup = (from: Float32Array) => {
            const data = new Float32Array(WIDTH * rows * 4);
            for (let i = 0; i < batch.count; i++) for (let k = 0; k < 3; k++) data[i * 4 + k] = from[i * 3 + k]!;
            const t = new THREE.DataTexture(data, WIDTH, rows, THREE.RGBAFormat, THREE.FloatType);
            t.needsUpdate = true;
            return t;
        };
        const positions = lookup(batch.positions);
        await pace();
        const normals = lookup(batch.normals);
        await pace();

        const size = small ? 512 : 1024;
        const seen = new THREE.WebGLRenderTarget(size, size, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
        const eye = new THREE.OrthographicCamera(-radius, radius, radius, -radius, 0, radius * 2);
        const scene = new THREE.Scene();
        const flat = new THREE.ShaderMaterial({
            side: THREE.DoubleSide,
            blending: THREE.NoBlending,
            vertexShader: "attribute vec3 color; varying vec3 c; void main() { c = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
            fragmentShader: "varying vec3 c; void main() { gl_FragColor = vec4(c, gl_FragCoord.z); }",
        });
        const solid = new THREE.Mesh(geometry, flat);
        solid.frustumCulled = false;
        scene.add(solid);

        const view = new THREE.Matrix4();
        const towards = new THREE.Vector3();
        const gather = new FullScreenQuad(
            new THREE.ShaderMaterial({
                uniforms: {
                    positions: { value: positions },
                    normals: { value: normals },
                    seen: { value: seen.texture },
                    view: { value: view },
                    towards: { value: towards },
                    firstRow: { value: firstRow },
                    share: { value: 4 / directions },
                    slack: { value: radius * 0.0022 },
                    range: { value: radius * 2 },
                },
                vertexShader: "void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }",
                fragmentShader: /* glsl */ `
                    precision highp float;
                    precision highp sampler2D;
                    uniform sampler2D positions, normals, seen;
                    uniform mat4 view;
                    uniform vec3 towards;
                    uniform float firstRow, share, slack, range;
                    void main() {
                        ivec2 at = ivec2(gl_FragCoord.xy) - ivec2(0, int(firstRow));
                        vec3 n = texelFetch(normals, at, 0).xyz;
                        float facing = dot(n, towards);
                        if (facing <= 0.0) discard;
                        vec3 p = texelFetch(positions, at, 0).xyz + (n * 2.0 + towards) * slack;
                        vec3 s = (view * vec4(p, 1.0)).xyz * 0.5 + 0.5;
                        vec4 hit = texture2D(seen, s.xy);
                        bool open = hit.a <= 0.0 || hit.a >= s.z - slack / range;
                        // light comes mostly from above, a little from the open sides
                        float sky = mix(0.3, 1.12, smoothstep(-0.25, 0.7, towards.y));
                        gl_FragColor = (open ? vec4(0.0, 0.0, 0.0, sky) : vec4(hit.rgb, 0.0)) * facing * share;
                    }`,
                blending: THREE.CustomBlending,
                blendSrc: THREE.OneFactor,
                blendDst: THREE.OneFactor,
                transparent: true,
                depthTest: false,
                depthWrite: false,
            })
        );

        const clearColor = new THREE.Color();
        const step = (work: () => void) => {
            const { autoClear } = renderer;
            const clearAlpha = renderer.getClearAlpha();
            renderer.getClearColor(clearColor);
            renderer.autoClear = false;
            renderer.setClearColor(0x000000, 0);
            work();
            renderer.setRenderTarget(null);
            renderer.autoClear = autoClear;
            renderer.setClearColor(clearColor, clearAlpha);
        };
        result.viewport.set(0, firstRow, WIDTH, rows);
        result.scissor.set(0, firstRow, WIDTH, rows);
        result.scissorTest = true;
        step(() => {
            renderer.setRenderTarget(result);
            renderer.clear();
        });
        for (let i = 0; i < directions; i++) {
            await pace();
            // evenly spread over the sphere
            const y = 1 - ((i + 0.5) / directions) * 2;
            const r = Math.sqrt(1 - y * y);
            const a = i * 2.399963;
            towards.set(Math.cos(a) * r, y, Math.sin(a) * r);
            eye.position.copy(center).addScaledVector(towards, radius);
            eye.up.set(Math.sin(a * 3), 0.3, Math.cos(a * 3)).normalize();
            eye.lookAt(center);
            eye.updateMatrixWorld(true);
            view.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse);
            step(() => {
                renderer.setRenderTarget(seen);
                renderer.clear();
                renderer.render(scene, eye);
                renderer.setRenderTarget(result);
                gather.render(renderer);
            });
        }
        used += rows * WIDTH;

        [geometry, flat, positions, normals, seen, gather, gather.material].forEach((d) => d.dispose());
    };

    return { texture: result.texture, bake, dispose: () => result.dispose() };
};
