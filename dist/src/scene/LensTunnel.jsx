import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { MeshTransmissionMaterial, Sparkles } from '@react-three/drei'
import { scroll, range, smooth } from '../store'
import { getAssets } from '../lib/assets'

const START = 0.4
const END = -31
const WALL_R = 2.25
const LENSES = [-3.5, -9.5, -18.5, -25.5]
const IRIS_Z = -14

// Biconvex lens element (lathe profile, axis = z)
function useLensGeometry(R = 1.9, t = 0.32, e = 0.06) {
  return useMemo(() => {
    const pts = []
    const n = 24
    for (let i = 0; i <= n; i++) {
      const r = (i / n) * R
      pts.push(new THREE.Vector2(r, -(e + (t - e) * (1 - (r / R) ** 2))))
    }
    for (let i = n; i >= 0; i--) {
      const r = (i / n) * R
      pts.push(new THREE.Vector2(r, e + (t - e) * (1 - (r / R) ** 2)))
    }
    const g = new THREE.LatheGeometry(pts, 96)
    g.rotateX(Math.PI / 2)
    return g
  }, [R, t, e])
}

function useBladeGeometry() {
  return useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(0, -0.42)
    s.quadraticCurveTo(1.3, -0.5, 2.55, -0.05)
    s.quadraticCurveTo(2.6, 0.25, 2.35, 0.42)
    s.quadraticCurveTo(1.2, 0.2, 0, 0.5)
    s.closePath()
    return new THREE.ShapeGeometry(s, 24)
  }, [])
}

export function LensTunnel() {
  const root = useRef()
  const ribs = useRef()
  const glows = useRef()
  const streaks = useRef()
  const blades = useRef([])
  const lens = useLensGeometry()
  const blade = useBladeGeometry()
  const assets = getAssets()

  const wallTex = useMemo(() => {
    const t = assets.ribs.clone()
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(2, 30)
    t.rotation = Math.PI / 2
    t.needsUpdate = true
    return t
  }, [assets])

  const RIBS = 46
  const GLOWS = 16
  const STREAKS = 240
  const streakData = useMemo(
    () =>
      Array.from({ length: STREAKS }, () => ({
        a: Math.random() * Math.PI * 2,
        r: 1.35 + Math.random() * 0.75,
        z: START - Math.random() * (START - END),
        l: 0.4 + Math.random() * 1.2,
      })),
    []
  )
  const dummy = useMemo(() => new THREE.Object3D(), [])

  useLayoutEffect(() => {
    for (let i = 0; i < RIBS; i++) {
      dummy.position.set(0, 0, START - 0.2 - i * 0.68)
      dummy.rotation.set(0, 0, 0)
      const s = 1 + (i % 4 === 0 ? -0.06 : 0)
      dummy.scale.set(s, s, 1)
      dummy.updateMatrix()
      ribs.current.setMatrixAt(i, dummy.matrix)
    }
    ribs.current.instanceMatrix.needsUpdate = true
    for (let i = 0; i < GLOWS; i++) {
      dummy.position.set(0, 0, START - 1 - i * 2.05)
      dummy.scale.setScalar(1)
      dummy.updateMatrix()
      glows.current.setMatrixAt(i, dummy.matrix)
    }
    glows.current.instanceMatrix.needsUpdate = true
  }, [dummy])

  useFrame((state) => {
    const z = scroll.camZ
    root.current.visible = z < 1.0 && scroll.progress < 0.62
    if (!root.current.visible) return
    const t = state.clock.elapsedTime
    // streaks stretch with camera speed — warp-like motion
    const stretch = 0.25 + Math.min(scroll.speed, 40) * 0.09
    streakData.forEach((d, i) => {
      dummy.position.set(Math.cos(d.a) * d.r, Math.sin(d.a) * d.r, d.z)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.set(1, 1, d.l * stretch)
      dummy.updateMatrix()
      streaks.current.setMatrixAt(i, dummy.matrix)
    })
    streaks.current.instanceMatrix.needsUpdate = true
    // iris opens as we approach it
    const open = smooth(range(z, IRIS_Z + 8, IRIS_Z + 1.5))
    blades.current.forEach((b, i) => {
      if (!b) return
      const a = (i / 9) * Math.PI * 2 + t * 0.05
      b.position.set(Math.cos(a) * 2.15, Math.sin(a) * 2.15, IRIS_Z + i * 0.004)
      b.rotation.set(0, 0, a + Math.PI + 0.32 + open * 1.15)
    })
    root.current.rotation.z = t * 0.03
  })

  return (
    <group ref={root} visible={false}>
      <pointLight position={[0, 0, -6]} intensity={14} distance={14} color="#ffe6c4" />
      <pointLight position={[0, 0, -16]} intensity={14} distance={14} color="#fff1dd" />
      <pointLight position={[0, 0, -27]} intensity={18} distance={14} color="#ffe6c4" />

      {/* barrel walls */}
      <mesh position={[0, 0, (START + END) / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[WALL_R, WALL_R, START - END, 96, 1, true]} />
        <meshStandardMaterial color="#0d0d0e" metalness={0.85} roughness={0.38} side={THREE.BackSide} bumpMap={wallTex} bumpScale={1.5} />
      </mesh>

      {/* machined ribs */}
      <instancedMesh ref={ribs} args={[null, null, RIBS]}>
        <torusGeometry args={[WALL_R - 0.08, 0.035, 10, 96]} />
        <meshStandardMaterial color="#26241f" metalness={1} roughness={0.25} />
      </instancedMesh>

      {/* light rings */}
      <instancedMesh ref={glows} args={[null, null, GLOWS]}>
        <torusGeometry args={[WALL_R - 0.2, 0.009, 8, 128]} />
        <meshBasicMaterial color={[3.2, 2.7, 2.1]} toneMapped={false} />
      </instancedMesh>

      {/* speed streaks */}
      <instancedMesh ref={streaks} args={[null, null, STREAKS]}>
        <boxGeometry args={[0.008, 0.008, 1]} />
        <meshBasicMaterial color={[2.4, 2.1, 1.7]} toneMapped={false} transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} />
      </instancedMesh>

      {/* glass lens elements */}
      {LENSES.map((z, i) => (
        <group key={z} position={[0, 0, z]}>
          <mesh geometry={lens}>
            <MeshTransmissionMaterial
              transmissionSampler
              thickness={1.1}
              roughness={0.02}
              ior={1.42}
              chromaticAberration={1}
              anisotropicBlur={0.2}
              distortion={0.35}
              distortionScale={0.45}
              temporalDistortion={0.12}
              color={i % 2 ? '#f6f1ea' : '#efe8dd'}
              iridescence={0.5}
              iridescenceIOR={1.25}
              backside={false}
            />
          </mesh>
          <mesh>
            <torusGeometry args={[1.92, 0.07, 16, 96]} />
            <meshStandardMaterial color="#c8b79d" metalness={1} roughness={0.22} />
          </mesh>
        </group>
      ))}

      {/* aperture iris */}
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh key={i} ref={(el) => (blades.current[i] = el)} geometry={blade}>
          <meshStandardMaterial color="#121212" metalness={0.9} roughness={0.32} side={THREE.DoubleSide} />
        </mesh>
      ))}

      {/* exit portal */}
      <mesh position={[0, 0, END + 0.4]}>
        <torusGeometry args={[1.7, 0.02, 12, 160]} />
        <meshBasicMaterial color={[4, 3.5, 2.8]} toneMapped={false} />
      </mesh>
      <Sparkles count={160} scale={[3.6, 3.6, 30]} position={[0, 0, -14]} size={2.2} speed={0.6} opacity={0.6} color="#f6e7d0" />
    </group>
  )
}
