# Lens to Logo — scroll-driven 3D story

React + React Three Fiber + drei + GSAP ScrollTrigger + Lenis.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

## Story map (scroll progress)

| Progress  | Scene | File |
|-----------|-------|------|
| 0 – 25%   | Studio set, camera dollies to the lens | `src/scene/Studio.jsx`, `CameraModel.jsx` |
| 25 – 50%  | Fly through the glass → lens tunnel (refraction, chromatic aberration, iris) | `LensTunnel.jsx`, `Effects.jsx` |
| 50 – 75%  | Floating camera, LCD shows the shot, rotates in 3D | `ScreenCamera.jsx` |
| 75 – 90%  | Photo expands into a 3D editing UI (layers, curves, grading, cursor) | `EditLab.jsx`, `lib/uiTextures.js` |
| 90 – 100% | UI dissolves (shader) → particles → emissive logo + spotlight + CTA | `LogoReveal.jsx`, `lib/materials.js` |

- Camera path: `src/scene/CameraRig.jsx` (`KEYS` = progress → position / look-at).
- Text timing + copy: `src/config.js` (`CHAPTERS`, `BRAND`).
- Scroll wiring (Lenis + pinned ScrollTrigger): `src/App.jsx`.

## Customising

- **Brand name / tagline / CTA link**: `src/config.js`. The logo wordmark, particles and camera badge update automatically.
- **Photo**: the hero shot is drawn procedurally in `drawPhoto()` (`src/lib/textures.js`). To use a real image, load it with `THREE.TextureLoader` in `src/lib/assets.js` and replace `photo` / `photoCanvas`.
- **Environment**: built from drei `Lightformer`s (an HDRI-style studio env with no network fetch). Swap in `<Environment files="/studio.hdr" />` in `Experience.jsx` for a real HDRI.

Dev helper: in the browser console, `__scroll.target = 0.8` jumps to any moment.
