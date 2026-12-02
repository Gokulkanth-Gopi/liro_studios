import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { scroll, pointer, dom, range, clamp, lerp, bump } from '../store'

// [progress, position, lookAt, responsive-fit weight]
const KEYS = [
  [0.0, [0.0, 0.55, 10.5], [0, -0.2, 0], 1],
  [0.1, [-2.6, 0.45, 7.4], [0, -0.05, 0], 1],
  [0.19, [-0.7, 0.18, 4.6], [0, 0, 0.5], 1],
  [0.25, [0, 0.0, 2.85], [0, 0, 0], 0.7],
  [0.3, [0, 0, 0.2], [0, 0, -6], 0],
  [0.4, [0, 0, -13], [0, 0, -24], 0],
  [0.48, [0, 0, -26.5], [0, 0, -40], 0],
  [0.55, [0, 0.05, -33.6], [-0.2, 0, -40], 1],
  [0.64, [0.6, 0.3, -33.7], [-0.2, 0, -40], 1],
  [0.75, [0, 0, -33.6], [-0.35, -0.05, -40], 1],
  [0.83, [0, 0.0, -32.6], [0, 0, -40], 1],
  [0.92, [0, -0.1, -32.9], [0, -0.2, -40], 1],
  [1.0, [0, -0.35, -33.2], [0, -0.6, -40], 1],
]

const posCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k[1])), false, 'centripetal')
const lookCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k[2])), false, 'centripetal')

function curveParam(p) {
  for (let i = 0; i < KEYS.length - 1; i++) {
    const a = KEYS[i][0]
    const b = KEYS[i + 1][0]
    if (p <= b) {
      const local = (p - a) / (b - a)
      return { t: (i + local) / (KEYS.length - 1), f: lerp(KEYS[i][3], KEYS[i + 1][3], local) }
    }
  }
  return { t: 1, f: 1 }
}

export function CameraRig() {
  const { camera, size } = useThree()
  const pos = useMemo(() => new THREE.Vector3(), [])
  const look = useMemo(() => new THREE.Vector3(), [])
  const right = useMemo(() => new THREE.Vector3(), [])
  const up = useMemo(() => new THREE.Vector3(), [])
  const prevZ = useRef(camera.position.z)

  useFrame((state, dt) => {
    dt = Math.min(dt, 1 / 20)
    // extra cinematic smoothing on top of Lenis
    scroll.progress = THREE.MathUtils.damp(scroll.progress, scroll.target, 5, dt)
    if (Math.abs(scroll.progress - scroll.target) < 1e-5) scroll.progress = scroll.target
    const p = scroll.progress
    pointer.sx = THREE.MathUtils.damp(pointer.sx, pointer.x, 3, dt)
    pointer.sy = THREE.MathUtils.damp(pointer.sy, pointer.y, 3, dt)

    const { t, f } = curveParam(p)
    posCurve.getPoint(t, pos)
    lookCurve.getPoint(t, look)

    // responsive: pull back on narrow viewports so the subject still fits
    const aspect = size.width / size.height
    const fit = clamp(1.55 / aspect, 1, 2.5)
    pos.sub(look).multiplyScalar(1 + (fit - 1) * f).add(look)

    // mouse parallax, damped down while threading the lens
    const par = 1 - 0.85 * bump(p, 0.22, 0.26, 0.31, 0.36)
    camera.position.copy(pos)
    camera.lookAt(look)
    right.setFromMatrixColumn(camera.matrix, 0)
    up.setFromMatrixColumn(camera.matrix, 1)
    camera.position.addScaledVector(right, pointer.sx * 0.35 * par).addScaledVector(up, pointer.sy * 0.2 * par)
    camera.lookAt(look)

    // barrel roll + widening FOV through the tunnel
    const tunnel = bump(p, 0.27, 0.33, 0.44, 0.52)
    camera.rotateZ(Math.sin(range(p, 0.28, 0.52) * Math.PI) * 0.4)
    const fov = 35 + tunnel * 16
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }

    // shared values for other scene parts
    scroll.camZ = camera.position.z
    scroll.speed = THREE.MathUtils.damp(scroll.speed, Math.abs(camera.position.z - prevZ.current) / Math.max(dt, 1e-3), 6, dt)
    prevZ.current = camera.position.z

    // white-out flash as we pass through the front glass
    if (dom.flash) {
      const z = camera.position.z
      const flash = Math.exp(-(((z - 0.95) / 0.55) ** 2))
      dom.flash.style.opacity = flash.toFixed(3)
    }
  })
  return null
}
