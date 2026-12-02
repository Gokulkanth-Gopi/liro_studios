import * as THREE from 'three'

const NOISE = /* glsl */ `
  float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
  float vnoise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    float a = hash(i), b = hash(i+vec2(1.,0.)), c = hash(i+vec2(0.,1.)), d = hash(i+vec2(1.,1.));
    vec2 u = f*f*(3.-2.*f);
    return mix(a,b,u.x) + (c-a)*u.y*(1.-u.x) + (d-b)*u.x*u.y;
  }
  float fbm(vec2 p){ float v = 0., a = .5; for(int i=0;i<5;i++){ v += a*vnoise(p); p *= 2.03; a *= .5; } return v; }
`

/**
 * Flat UI / photo panel with:
 *  - optional colour grade (for the hero photo)
 *  - noise-based dissolve with a glowing burn edge (logo transition)
 */
export function makePanelMaterial(map, { photo = false, seed = 0 } = {}) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    side: THREE.DoubleSide,
    uniforms: {
      uMap: { value: map },
      uAlpha: { value: 1 },
      uDissolve: { value: 0 },
      uGrade: { value: 0 },
      uBright: { value: 1 },
      uIsPhoto: { value: photo ? 1 : 0 },
      uSeed: { value: seed },
      uEdge: { value: new THREE.Color('#ffd9a8') },
      uExposure: { value: 1.18 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uAlpha, uDissolve, uGrade, uIsPhoto, uSeed, uExposure, uBright;
      uniform vec3 uEdge;
      varying vec2 vUv;
      ${NOISE}
      vec3 gradeColor(vec3 c){
        vec3 g = pow(max(c, 0.0), vec3(0.92));
        g = mix(g, g*g*(3.0-2.0*g), 0.55);          // S-curve contrast
        g *= vec3(1.07, 1.0, 0.88);                  // warm brand grade
        float l = dot(g, vec3(0.2126, 0.7152, 0.0722));
        g = mix(vec3(l), g, 1.15);                   // saturation
        g = mix(g, g + vec3(0.02, 0.01, -0.01), smoothstep(0.6, 0.0, l)); // tinted shadows
        float v = smoothstep(0.95, 0.25, length(vUv - 0.5));
        g *= mix(0.72, 1.0, v);                       // vignette
        return g;
      }
      void main(){
        vec4 col = texture2D(uMap, vUv);
        if (uIsPhoto > 0.5) {
          col.rgb = mix(col.rgb, gradeColor(col.rgb), uGrade) * uBright;
        }
        col.rgb *= uExposure;
        float n = fbm(vUv * vec2(7.0, 4.5) + uSeed * 13.0) * 0.8 + vUv.y * 0.2;
        float d = uDissolve * 1.15 - 0.08;
        if (uDissolve > 0.0 && n < d) discard;
        float edge = (1.0 - smoothstep(0.0, 0.07, n - d)) * step(0.001, uDissolve);
        col.rgb += uEdge * edge * 3.0;
        gl_FragColor = vec4(col.rgb, col.a * uAlpha);
        #include <colorspace_fragment>
      }
    `,
  })
}

/** Particles that fly from the UI panels into the logo silhouette. */
export function makeParticleMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uSize: { value: 15 },
      uPR: { value: 1 },
      uStartScale: { value: 1 },
      uFade: { value: 1 },
    },
    vertexShader: /* glsl */ `
      uniform float uProgress, uTime, uSize, uPR, uStartScale, uFade;
      attribute vec3 aStart;
      attribute vec4 aRand;
      attribute vec3 aColor;
      varying vec3 vColor;
      varying float vAlpha;
      float ease(float t){ return t < 0.5 ? 4.0*t*t*t : 1.0 - pow(-2.0*t + 2.0, 3.0) / 2.0; }
      void main(){
        float delay = aRand.x * 0.42;
        float t = clamp((uProgress - delay) / 0.58, 0.0, 1.0);
        float e = ease(t);
        vec3 start = aStart * vec3(uStartScale, uStartScale, 1.0);
        vec3 pos = mix(start, position, e);
        float arc = sin(e * 3.14159);
        float ang = aRand.y * 6.2831 + uTime * (0.25 + aRand.z * 0.4);
        pos.xy += vec2(cos(ang), sin(ang)) * arc * (0.4 + aRand.z * 1.3);
        pos.z += arc * (aRand.w - 0.55) * 1.8;
        // living shimmer once settled
        pos += vec3(
          sin(uTime * 1.3 + aRand.y * 40.0),
          cos(uTime * 1.1 + aRand.z * 40.0),
          sin(uTime * 0.9 + aRand.w * 40.0)) * 0.01 * e;
        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mv;
        float size = uSize * (0.55 + aRand.w * 0.9) * (1.0 + arc * 0.5);
        gl_PointSize = size * uPR / -mv.z;
        vColor = aColor;
        float appear = smoothstep(0.0, 0.06, uProgress - delay * 0.15);
        float twinkle = 0.75 + 0.25 * sin(uTime * 3.0 + aRand.y * 50.0);
        vAlpha = appear * mix(1.0, uFade * twinkle, e);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vAlpha;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        a *= a;
        gl_FragColor = vec4(vColor * 1.8, a * vAlpha);
        #include <colorspace_fragment>
      }
    `,
  })
}
