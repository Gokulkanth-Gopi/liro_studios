import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { scroll, range, easeInOut, easeOut, lerp, smooth } from '../store'
import { getAssets } from '../lib/assets'
import { makePanelMaterial } from '../lib/materials'
import { makeCanvas, toTexture } from '../lib/textures'
import {
  drawLayers,
  drawCurves,
  drawGrading,
  curvePoints,
  LAYERS_SIZE,
  CURVES_SIZE,
  GRADING_SIZE,
} from '../lib/uiTextures'

// Layout in lab-local units (the lab group sits at the screen camera's position).
export const PANELS = [
  { key: 'chrome', pos: [0, 0, 0], size: [7, 4], from: [0, -0.4, -1.5] },
  { key: 'layers', pos: [2.55, 0.72, 0.28], size: [1.6, 1.85], from: [1.6, 0.6, 1.8] },
  { key: 'curves', pos: [2.55, -1.05, 0.42], size: [1.6, 1.5], from: [1.8, -0.8, 2.2] },
  { key: 'grading', pos: [-3.05, -1.25, 0.65], size: [1.6, 1.125], from: [-1.8, -0.6, 2.4] },
  { key: 'info', pos: [-2.75, 1.42, 0.5], size: [1.3, 0.53], from: [-1.4, 0.8, 2.2] },
  { key: 'photo', pos: [-0.35, -0.05, 0.06], size: [3.75, 2.5] },
]
const P = Object.fromEntries(PANELS.map((p) => [p.key, p]))
const LCD = { pos: [-0.35, -0.05, 0.54], size: [1.95, 1.3] }

// texture pixel → lab-local position on a panel
function onPanel(key, px, py, W, H) {
  const p = P[key]
  return [p.pos[0] + (px / W - 0.5) * p.size[0], p.pos[1] + (0.5 - py / H) * p.size[1]]
}
function curvePointWorld(s) {
  const { W, H, gx, gy, gw, gh } = CURVES_SIZE
  const [x, y] = curvePoints(s)[2]
  return onPanel('curves', gx + x * gw, gy + gh - y * gh, W, H)
}
const LAYER_ROW0 = onPanel('layers', 300, LAYERS_SIZE.rowY + LAYERS_SIZE.rowH / 2, LAYERS_SIZE.W, LAYERS_SIZE.H)

function useCursorGeometry() {
  return useMemo(() => {
    const pts = [
      [0, 0],
      [0, -0.3],
      [0.072, -0.236],
      [0.122, -0.346],
      [0.16, -0.33],
      [0.11, -0.222],
      [0.205, -0.222],
    ]
    const make = (scale, off) => {
      const s = new THREE.Shape()
      pts.forEach(([x, y], i) => {
        const X = x * scale + off[0]
        const Y = y * scale + off[1]
        i ? s.lineTo(X, Y) : s.moveTo(X, Y)
      })
      s.closePath()
      return new THREE.ShapeGeometry(s)
    }
    return { fill: make(1, [0, 0]), outline: make(1.22, [-0.018, 0.03]) }
  }, [])
}

export function EditLab({ labScale = 1 }) {
  const root = useRef()
  const meshes = useRef({})
  const cursor = useRef()
  const ripple = useRef()
  const assets = getAssets()
  const cursorGeo = useCursorGeometry()

  const ui = useMemo(() => {
    const [layersC] = makeCanvas(LAYERS_SIZE.W, LAYERS_SIZE.H)
    const [curvesC] = makeCanvas(CURVES_SIZE.W, CURVES_SIZE.H)
    const [gradingC] = makeCanvas(GRADING_SIZE.W, GRADING_SIZE.H)
    drawLayers(layersC, assets.photoCanvas, 1)
    drawCurves(curvesC, 0, assets.hist, false)
    drawGrading(gradingC, 0)
    const tex = {
      chrome: assets.chrome,
      info: assets.info,
      photo: assets.photo,
      layers: toTexture(layersC),
      curves: toTexture(curvesC),
      grading: toTexture(gradingC),
    }
    const mats = {}
    PANELS.forEach((p, i) => {
      mats[p.key] = makePanelMaterial(tex[p.key], { photo: p.key === 'photo', seed: i * 1.7 })
    })
    return { layersC, curvesC, gradingC, tex, mats, state: { s: -1, active: 1, drag: null } }
  }, [assets])

  useFrame((state) => {
    const p = scroll.progress
    root.current.visible = p > 0.745 && p < 0.975
    if (!root.current.visible) return
    const t = state.clock.elapsedTime

    // --- panels fly in, staggered ---
    PANELS.forEach((panel, i) => {
      const m = meshes.current[panel.key]
      const mat = ui.mats[panel.key]
      if (panel.key === 'photo') return
      const a = easeOut(range(p, 0.758 + i * 0.008, 0.8 + i * 0.008))
      const f = panel.from
      m.position.set(panel.pos[0] + f[0] * (1 - a), panel.pos[1] + f[1] * (1 - a), panel.pos[2] + f[2] * (1 - a))
      m.rotation.set(0, (1 - a) * 0.7 * Math.sign(panel.pos[0] || 1), 0)
      // gentle independent float for depth
      m.position.y += Math.sin(t * 0.7 + i) * 0.015 * a
      mat.uniforms.uAlpha.value = a
      mat.uniforms.uDissolve.value = range(p, 0.9 + i * 0.006, 0.94 + i * 0.006)
    })

    // --- the photo lifts off the LCD and expands into the canvas ---
    const m = range(p, 0.75, 0.795)
    const e = easeInOut(m)
    const photo = meshes.current.photo
    const pm = ui.mats.photo
    photo.visible = p > 0.748
    // LCD lives outside the (responsively scaled) lab group, so compensate
    const k = 1 / labScale
    photo.position.set(
      lerp(LCD.pos[0] * k, P.photo.pos[0], e),
      lerp(LCD.pos[1] * k, P.photo.pos[1], e),
      lerp(LCD.pos[2] * k, P.photo.pos[2], e) + Math.sin(e * Math.PI) * 0.9
    )
    photo.scale.set(lerp(LCD.size[0] * k, P.photo.size[0], e), lerp(LCD.size[1] * k, P.photo.size[1], e), 1)
    photo.rotation.set(Math.sin(e * Math.PI) * -0.12, Math.sin(e * Math.PI) * 0.18, 0)
    pm.uniforms.uDissolve.value = range(p, 0.915, 0.955)

    // --- scripted edit: cursor drags the curve, then picks the grade layer ---
    const u = range(p, 0.792, 0.89)
    const s = smooth(range(u, 0.24, 0.56))
    const clicked = u > 0.76
    pm.uniforms.uGrade.value = 0.62 * s + 0.38 * smooth(range(u, 0.76, 0.92))

    const start = [0.7, -1.9]
    const pt0 = curvePointWorld(0)
    const ptS = curvePointWorld(s)
    const photoSpot = [0.15, 0.25]
    let cx
    let cy
    if (u < 0.24) {
      const k = easeInOut(range(u, 0.02, 0.22))
      ;[cx, cy] = [lerp(start[0], pt0[0], k), lerp(start[1], pt0[1], k)]
    } else if (u < 0.58) {
      ;[cx, cy] = ptS
    } else if (u < 0.92) {
      const k = easeInOut(range(u, 0.58, 0.74))
      const k2 = easeInOut(range(u, 0.8, 0.92))
      cx = lerp(lerp(ptS[0], LAYER_ROW0[0], k), photoSpot[0], k2)
      cy = lerp(lerp(ptS[1], LAYER_ROW0[1], k), photoSpot[1], k2)
    } else {
      ;[cx, cy] = photoSpot
    }
    cursor.current.position.set(cx, cy, 0.9)
    const cursorIn = range(p, 0.792, 0.8) * (1 - range(p, 0.895, 0.905))
    cursor.current.scale.setScalar(cursorIn * (u > 0.24 && u < 0.58 ? 0.9 : 1))
    cursor.current.visible = cursorIn > 0.001

    // click ripple on the layer row
    const r = range(u, 0.74, 0.84)
    ripple.current.visible = r > 0 && r < 1
    ripple.current.position.set(LAYER_ROW0[0], LAYER_ROW0[1], 0.88)
    ripple.current.scale.setScalar(0.05 + r * 0.35)
    ripple.current.material.opacity = (1 - r) * 0.9

    // redraw animated UI only when state changes
    const st = ui.state
    const dragging = u > 0.24 && u < 0.58
    const active = clicked ? 0 : 1
    if (Math.abs(st.s - s) > 0.002 || st.drag !== dragging) {
      drawCurves(ui.curvesC, s, assets.hist, dragging)
      drawGrading(ui.gradingC, s)
      ui.tex.curves.needsUpdate = true
      ui.tex.grading.needsUpdate = true
      st.s = s
      st.drag = dragging
    }
    if (st.active !== active) {
      drawLayers(ui.layersC, assets.photoCanvas, active)
      ui.tex.layers.needsUpdate = true
      st.active = active
    }
  })

  return (
    <group ref={root} visible={false}>
      {PANELS.map((panel) => (
        <mesh
          key={panel.key}
          ref={(el) => (meshes.current[panel.key] = el)}
          position={panel.pos}
          material={ui.mats[panel.key]}
          renderOrder={panel.key === 'chrome' ? 0 : panel.key === 'photo' ? 1 : 2}
        >
          <planeGeometry args={panel.key === 'photo' ? [1, 1] : panel.size} />
        </mesh>
      ))}
      <group ref={cursor} renderOrder={5}>
        <mesh geometry={cursorGeo.outline} renderOrder={5}>
          <meshBasicMaterial color="#0a0a0a" toneMapped={false} depthTest={false} />
        </mesh>
        <mesh geometry={cursorGeo.fill} position={[0, 0, 0.001]} renderOrder={6}>
          <meshBasicMaterial color="#ffffff" toneMapped={false} depthTest={false} />
        </mesh>
      </group>
      <mesh ref={ripple} renderOrder={4}>
        <ringGeometry args={[0.8, 1, 48]} />
        <meshBasicMaterial color="#69c45b" transparent toneMapped={false} depthTest={false} />
      </mesh>
    </group>
  )
}
