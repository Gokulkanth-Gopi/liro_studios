import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import { CameraModel } from './CameraModel'
import { scroll, pointer, range, easeInOut, easeOut, lerp } from '../store'

export const SCREEN_Z = -40

/**
 * Same camera model, turned around so the LCD faces the viewer.
 * It tumbles in from the tunnel, turns in 3D, and settles perfectly
 * face-on at p = 0.75 so the photo can lift off the screen.
 */
export function ScreenCamera() {
  const root = useRef()
  const cam = useRef()
  const screen = useRef()
  const hud = useRef()

  useFrame((state) => {
    const p = scroll.progress
    root.current.visible = p > 0.36 && p < 0.84
    if (!root.current.visible) return
    const t = state.clock.elapsedTime

    const arrive = easeInOut(range(p, 0.44, 0.6))
    const settle = 1 - easeInOut(range(p, 0.66, 0.745))
    const turn = range(p, 0.56, 0.745)
    const live = settle * (1 - range(p, 0.745, 0.75))

    // big spin on arrival, then a slow 3D figure-eight while text is up
    let ry = Math.PI + (1 - arrive) * -2.9 + Math.sin(turn * Math.PI * 2) * 0.42 * settle
    let rx = (1 - arrive) * 0.5 + Math.sin(turn * Math.PI * 4) * 0.12 * settle
    let rz = (1 - arrive) * -0.35 + Math.sin(turn * Math.PI * 2) * 0.05 * settle
    ry += (pointer.sx * 0.25 + Math.sin(t * 0.5) * 0.04) * live
    rx += (-pointer.sy * 0.15 + Math.cos(t * 0.6) * 0.03) * live

    // exit: body drops away once the photo detaches (p > 0.75)
    const exit = easeOut(range(p, 0.75, 0.8))
    cam.current.rotation.set(rx + exit * 0.9, ry, rz)
    cam.current.position.set(0, Math.sin(t * 0.9) * 0.03 * live - exit * 3.4, (1 - arrive) * -6 - exit * 4)
    cam.current.scale.setScalar(lerp(0.75, 1, arrive))

    // screen powers on
    const on = range(p, 0.5, 0.56)
    const flicker = on < 1 ? 0.6 + 0.4 * Math.sin(t * 60) : 1
    screen.current.material.color.setScalar(on * flicker)
    screen.current.visible = p < 0.752
    hud.current.material.opacity = 0.9 * on * (1 - range(p, 0.72, 0.75))
  })

  return (
    <group ref={root} position={[0, 0, SCREEN_Z]} visible={false}>
      {/* LCD centre sits at local x=0.3 on the model; offset so it lands at x=-0.35 once turned */}
      <group position={[-0.05, 0.05, 0]}>
        <CameraModel ref={cam} screenRef={screen} hudRef={hud} showScreen />
      </group>
      <spotLight position={[3, 4, 6]} intensity={60} angle={0.6} penumbra={1} color="#ffffff" />
      <spotLight position={[-4, -1, 3]} intensity={25} angle={0.7} penumbra={1} color="#70c6e1" />
      <Sparkles count={60} scale={[9, 5, 4]} size={1.4} speed={0.2} opacity={0.3} color="#69c45b" />
    </group>
  )
}
