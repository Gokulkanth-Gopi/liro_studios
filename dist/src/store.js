// Mutable, non-reactive state shared between the DOM scroll layer and the R3F scene.
// Written by GSAP/pointer handlers, read inside useFrame — no React re-renders.
export const scroll = {
  target: 0, // raw ScrollTrigger progress
  progress: 0, // damped progress used by the scene
  camZ: 10, // current camera z, used for scene visibility gating
  speed: 0, // camera speed (units / s)
}

export const pointer = { x: 0, y: 0, sx: 0, sy: 0 }

export const dom = { flash: null, tl: null }

// On-demand rendering: the scene draws only while something changes (scroll,
// pointer, logo hand-off), plus gentle 30fps ambient motion when idle.
// `started` stays false behind the host's loading screen, so nothing is drawn there.
export const render = { started: typeof window === 'undefined' || window.self === window.top, busyUntil: 0 }

// Logo hand-off with the host page: when the host starts docking the logo into
// its navbar it sends LOGO_DOCK, and the particle logo fades out underneath.
export const dock = { target: 0, value: 0 }

// Screen-space rect of the formed logo (CSS px inside the iframe).
export const logoRect = { left: 0, top: 0, width: 0, height: 0, valid: false }

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const range = (p, a, b) => clamp((p - a) / (b - a))
export const lerp = (a, b, t) => a + (b - a) * t
export const smooth = (t) => t * t * (3 - 2 * t)
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const easeOut = (t) => 1 - Math.pow(1 - t, 3)
// 0 → 1 → 0 over [a, d], flat at 1 between b and c
export const bump = (p, a, b, c, d) => smooth(range(p, a, b)) * (1 - smooth(range(p, c, d)))

export const isMobile = () => typeof window !== 'undefined' && window.innerWidth < 768
