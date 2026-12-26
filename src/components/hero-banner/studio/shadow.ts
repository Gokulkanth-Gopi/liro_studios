import * as THREE from "three";

/**
 * Sun shadows with a true penumbra: crisp where an object touches the floor, softer the
 * further the shadow falls. Two steps per pixel: look for what blocks the light and how far
 * away it is, then blur by that distance. Here `shadow.radius` is the width of the sun:
 * penumbra (share of the shadow map) per unit of depth difference.
 * `steep`: allowance for faces the light only grazes; too little shows as specks.
 */
export const softShadow = (small: boolean, steep = 0.3) => {
    const source = THREE.ShaderChunk.shadowmap_pars_fragment;
    const from = source.indexOf("#if defined( SHADOWMAP_TYPE_PCF )");
    const to = source.indexOf("#elif defined( SHADOWMAP_TYPE_PCF_SOFT )");
    const body = /* glsl */ `#if defined( SHADOWMAP_TYPE_PCF )
            float turn = 6.28318 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
            float reachUv = shadowRadius * 0.16;
            float texelUv = 1.0 / shadowMapSize.x;
            float blockers = 0.0, found = 0.0;
            for (int i = 0; i < SEEK; i++) {
                float r = sqrt((float(i) + 0.5) / float(SEEK)), a = float(i) * 2.39996 + turn;
                float d = unpackRGBAToDepth(texture2D(shadowMap, shadowCoord.xy + vec2(cos(a), sin(a)) * r * reachUv));
                if (d < shadowCoord.z - r * reachUv * STEEP) { blockers += d; found += 1.0; }
            }
            if (found > float(SEEK) - 0.5) {
                shadow = 0.0; // deep in shadow: nothing left to blur
            } else if (found > 0.0) {
                float blur = clamp((shadowCoord.z - blockers / found) * shadowRadius, texelUv * 1.3, reachUv);
                shadow = 0.0;
                for (int i = 0; i < TAPS; i++) {
                    float r = sqrt((float(i) + 0.5) / float(TAPS)), a = float(i) * 2.39996 + turn;
                    shadow += texture2DCompare(shadowMap, shadowCoord.xy + vec2(cos(a), sin(a)) * r * blur, shadowCoord.z - r * blur * STEEP);
                }
                shadow /= float(TAPS);
            }
        `;
    return `#define STEEP ${steep.toFixed(2)}\n#define SEEK ${small ? 8 : 12}\n#define TAPS ${small ? 14 : 24}\n${source.slice(0, from)}${body}${source.slice(to)}`;
};

/** Skip a lamp, and its shadow, where it is out of reach or the surface faces away from it. */
export const litSide = THREE.ShaderChunk.lights_fragment_begin
    .replace(/(get(?:Point|Directional)LightInfo\(.*\);)/g, "$1\n\t\tdirectLight.visible = directLight.visible && dot( geometryNormal, directLight.direction ) > 0.0;")
    .replace(/RE_Direct\( directLight/g, "if ( directLight.visible ) RE_Direct( directLight");
