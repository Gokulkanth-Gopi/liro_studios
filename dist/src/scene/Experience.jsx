import { Suspense, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, AdaptiveDpr, PerformanceMonitor } from '@react-three/drei'
import { CameraRig } from './CameraRig'
import { Studio } from './Studio'
import { LensTunnel } from './LensTunnel'
import { ScreenCamera, SCREEN_Z } from './ScreenCamera'
import { EditLab } from './EditLab'
import { LogoReveal } from './LogoReveal'
import { Effects } from './Effects'
import { scroll, pointer, dom, dock, render, logoRect, range, clamp, isMobile } from '../store'
import { getAssets } from '../lib/assets'

// HDRI-style studio environment built from light panels (no network fetch).
function StudioEnvironment() {
  return (
    <Environment resolution={isMobile() ? 128 : 256} frames={1} environmentIntensity={0.85}>
      <group rotation={[-Math.PI / 3, 0, 1]}>
        <Lightformer form="rect" intensity={4} color="#f0fbf0" position={[0, 5, -9]} scale={[10, 10, 1]} />
        <Lightformer form="rect" intensity={2} position={[-5, 1, -1]} rotation-y={Math.PI / 2} scale={[20, 0.5, 1]} />
        <Lightformer form="rect" intensity={2} position={[-5, -1, -1]} rotation-y={Math.PI / 2} scale={[20, 0.5, 1]} />
        <Lightformer form="rect" intensity={2} color="#e4f5ea" position={[10, 1, 0]} rotation-y={-Math.PI / 2} scale={[20, 1, 1]} />
      </group>
      <Lightformer form="rect" intensity={1.5} color="#e8f8ee" position={[4, 2, 9]} scale={[3, 1.2, 1]} />
    </Environment>
  )
}

// Soft beige glow far behind the floating screen + UI sections.
function BackGlow() {
  const ref = useRef()
  const assets = getAssets()
  useFrame(() => {
    const p = scroll.progress
    ref.current.visible = p > 0.4
    ref.current.material.opacity = range(p, 0.45, 0.56) * (1 - range(p, 0.88, 0.94)) * 0.22
  })
  return (
    <mesh ref={ref} position={[0, 0, SCREEN_Z - 16]}>
      <planeGeometry args={[46, 30]} />
      <meshBasicMaterial map={assets.glow} color="#69c45b" transparent depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

// Subtle stage tilt following the mouse for the lab + logo.
function Stage({ children }) {
  const ref = useRef()
  useFrame((state) => {
    const t = state.clock.elapsedTime
    // ease in after the photo has left the LCD so the hand-off lines up
    // and flatten again before the logo hand-off so it lines up with the host's logo
    const w = range(scroll.progress, 0.77, 0.81) * (1 - range(scroll.progress, 0.9, 0.94))
    ref.current.rotation.y = (pointer.sx * 0.12 + Math.sin(t * 0.3) * 0.02) * w
    ref.current.rotation.x = -pointer.sy * 0.07 * w
  })
  return (
    <group position={[0, 0, SCREEN_Z]}>
      <group ref={ref}>{children}</group>
    </group>
  )
}

function Responsive({ children }) {
  const { size } = useThree()
  const aspect = size.width / size.height
  const labScale = clamp(aspect / 1.25, 0.62, 1)
  return children(labScale)
}

// Drives the DOM text timeline from the *damped* progress (so copy moves in
// lock-step with the camera) and reports scene state to the host page.
const embedded = typeof window !== 'undefined' && window.self !== window.top
function Reporter() {
  const last = useRef({ p: -1, l: 0, t: 0, w: 0 })
  useFrame(() => {
    const p = scroll.progress
    if (dom.tl && Math.abs(dom.tl.progress() - p) > 1e-5) dom.tl.progress(p)
    if (!embedded) return
    const L = last.current
    const moved =
      Math.abs(L.p - p) > 1e-4 ||
      (logoRect.valid && (Math.abs(L.l - logoRect.left) > 0.5 || Math.abs(L.t - logoRect.top) > 0.5 || Math.abs(L.w - logoRect.width) > 0.5))
    if (!moved) return
    L.p = p
    L.l = logoRect.left
    L.t = logoRect.top
    L.w = logoRect.width
    window.parent.postMessage(
      {
        type: 'SCENE_STATE',
        progress: p,
        rect: logoRect.valid ? { left: logoRect.left, top: logoRect.top, width: logoRect.width, height: logoRect.height } : null,
      },
      '*'
    )
  })
  return null
}

// Requests frames only when needed: every display frame while the camera, pointer
// or logo hand-off is still moving, otherwise ~30fps for ambient motion.
function Ticker() {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    let raf = 0
    let last = 0
    const loop = (t) => {
      raf = requestAnimationFrame(loop)
      if (!render.started) return
      const busy =
        t < render.busyUntil ||
        Math.abs(scroll.progress - scroll.target) > 1e-4 ||
        Math.abs(pointer.sx - pointer.x) > 2e-3 ||
        Math.abs(pointer.sy - pointer.y) > 2e-3 ||
        Math.abs(dock.value - dock.target) > 2e-3
      if (busy || t - last >= 33) {
        last = t
        invalidate()
      }
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [invalidate])
  return null
}

// On phones, compile every material in the story (including the scenes that
// start hidden) while the loading screen is still up. Otherwise each scene
// compiles the first time the camera reaches it, which froze slow phones.
function Ready({ onReady }) {
  const { gl, scene, camera } = useThree()
  const readyRef = useRef(onReady)
  readyRef.current = onReady
  useEffect(() => {
    let cancelled = false
    let raf = 0
    // Laptops/desktops compile fast enough on the fly; only phones pre-compile.
    if (!isMobile()) {
      raf = requestAnimationFrame(() => readyRef.current?.())
      return () => cancelAnimationFrame(raf)
    }
    if (embedded) window.parent.postMessage({ type: 'LOAD_PROGRESS', progress: 0.8 }, '*')
    const shown = []
    scene.traverse((o) => {
      if (!o.visible) {
        o.visible = true
        shown.push(o)
      }
    })
    const done = () => {
      shown.forEach((o) => (o.visible = false)) // the frame loop sets the real visibility
      if (!cancelled) raf = requestAnimationFrame(() => readyRef.current?.())
    }
    const compile = gl.compileAsync ? gl.compileAsync(scene, camera) : Promise.resolve(gl.compile(scene, camera))
    Promise.race([compile, new Promise((r) => setTimeout(r, 5000))]).then(done, done)
    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
    }
  }, [gl, scene, camera])
  return null
}

export function Experience({ onReady, active = true }) {
  // Resolution adapts to the device: drop toward 1x when frames run slow,
  // climb back toward 1.5x when there is headroom.
  const mobile = isMobile()
  // Phones: deep Liro brand blue instead of black (desktop keeps the black studio)
  const bg = mobile ? '#17264f' : '#0a0a0a'
  // 1x pixels: the scene is soft and glowing, so extra resolution mostly cost frame rate
  const maxDpr = 1
  const [dpr, setDpr] = useState(maxDpr)
  return (
    <Canvas
      frameloop={active ? 'demand' : 'never'}
      shadows={!mobile}
      dpr={dpr}
      gl={{ antialias: false, powerPreference: 'high-performance', stencil: false }}
      camera={{ fov: 35, position: [0, 0.55, 10.5], near: 0.05, far: 120 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.setClearColor(bg)
      }}
    >
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 12, 34]} />
      <Suspense fallback={null}>
        <StudioEnvironment />
        <CameraRig />
        <Studio />
        <LensTunnel />
        <ScreenCamera />
        <BackGlow />
        <Responsive>
          {(labScale) => (
            <Stage>
              <group scale={labScale}>
                <EditLab labScale={labScale} />
              </group>
              <LogoReveal labScale={labScale} />
            </Stage>
          )}
        </Responsive>
        {/* Post-processing is the heaviest part to build and draw: skip it on phones */}
        {!mobile && <Effects />}
        <Reporter />
        <Ticker />
        <Ready onReady={onReady} />
      </Suspense>
      <PerformanceMonitor
        onIncline={() => setDpr((d) => Math.min(maxDpr, d + 0.25))}
        onDecline={() => setDpr((d) => Math.max(1, d - 0.25))}
        flipflops={4}
        onFallback={() => setDpr(1)}
      />
      <AdaptiveDpr pixelated={false} />
    </Canvas>
  )
}
