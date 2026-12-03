import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { RoundedBox, Sparkles } from '@react-three/drei'
import { CameraModel } from './CameraModel'
import { scroll, pointer, range, easeInOut, isMobile } from '../store'

const FLOOR_Y = -2.6

// Seamless cyclorama: floor that curves up into a back wall.
function useCycGeometry() {
  return useMemo(() => {
    const L = 34
    // Phones pull the camera back to fit the narrow screen, so the sheet is made
    // much wider there to keep its side edges out of view against the brand blue.
    const g = new THREE.PlaneGeometry(isMobile() ? 110 : 36, L, 1, 120)
    const pos = g.attributes.position
    const floorLen = 15
    const r = 4.5
    const arc = (Math.PI / 2) * r
    for (let i = 0; i < pos.count; i++) {
      const s = ((pos.getY(i) + L / 2) / L) * L
      let y
      let z
      if (s < floorLen) {
        y = 0
        z = 11 - s
      } else if (s < floorLen + arc) {
        const a = (s - floorLen) / r
        z = 11 - floorLen - r * Math.sin(a)
        y = r * (1 - Math.cos(a))
      } else {
        z = 11 - floorLen - r
        y = r + (s - floorLen - arc)
      }
      pos.setXYZ(i, pos.getX(i), y + FLOOR_Y, z)
    }
    g.computeVertexNormals()
    return g
  }, [])
}

function legsBetween(top, radius, floorY, offset = 0) {
  return [0, 1, 2].map((i) => {
    const a = (i / 3) * Math.PI * 2 + offset
    const foot = new THREE.Vector3(Math.cos(a) * radius, floorY, Math.sin(a) * radius)
    const mid = top.clone().add(foot).multiplyScalar(0.5)
    const len = top.distanceTo(foot)
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), foot.clone().sub(top).normalize())
    return { mid, len, q }
  })
}

const standLegs = legsBetween(new THREE.Vector3(0, FLOOR_Y + 0.55, 0), 0.5, FLOOR_Y)

function Spot({ target = [0, 0, 0], ...props }) {
  const [obj] = useState(() => new THREE.Object3D())
  return (
    <>
      <primitive object={obj} position={target} />
      <spotLight target={obj} {...props} />
    </>
  )
}

function LightStand({ position, lookAt = [0, 0, 0], size = [1.3, 1.7], strip = false }) {
  const head = useRef()
  useLayoutEffect(() => {
    head.current.lookAt(...lookAt)
  }, [lookAt])
  const [w, h] = size
  const topY = position[1]
  const legLen = topY - FLOOR_Y
  return (
    <group position={[position[0], 0, position[2]]}>
      {/* pole */}
      <mesh position={[0, (topY + FLOOR_Y) / 2, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.035, legLen, 12]} />
        <meshStandardMaterial color="#1a1a1a" metalness={0.8} roughness={0.35} />
      </mesh>
      {standLegs.map(({ mid, len, q }, i) => (
        <mesh key={i} position={mid} quaternion={q} castShadow>
          <cylinderGeometry args={[0.018, 0.018, len, 8]} />
          <meshStandardMaterial color="#1a1a1a" metalness={0.8} roughness={0.35} />
        </mesh>
      ))}
      <group ref={head} position={[0, topY, 0]}>
        {/* soft box housing */}
        <mesh position={[0, 0, -0.22]} castShadow>
          <boxGeometry args={[w + 0.1, h + 0.1, 0.42]} />
          <meshStandardMaterial color="#121212" roughness={0.95} />
        </mesh>
        {/* diffuser */}
        <mesh position={[0, 0, 0.0]}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial color={strip ? [3.2, 3.0, 2.7] : [2.6, 2.45, 2.2]} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

export function Studio() {
  const root = useRef()
  const cam = useRef()
  const cyc = useCycGeometry()

  useFrame((state) => {
    const p = scroll.progress
    root.current.visible = scroll.camZ > 0.8
    if (!root.current.visible) return
    const t = state.clock.elapsedTime
    // camera hero: starts 3/4, straightens up as we dolly in so we fly cleanly into the lens
    const settle = 1 - easeInOut(range(p, 0.12, 0.235))
    const interact = settle
    cam.current.rotation.y = -0.55 * settle + pointer.sx * 0.22 * interact + Math.sin(t * 0.4) * 0.03 * interact
    cam.current.rotation.x = -pointer.sy * 0.08 * interact + Math.sin(t * 0.55) * 0.015 * interact
    cam.current.position.y = Math.sin(t * 0.8) * 0.02 * interact
  })

  return (
    <group ref={root}>
      {/* lighting */}
      <ambientLight intensity={0.12} />
      <Spot
        position={[-5, 6, 6]}
        target={[0, -0.5, 0]}
        intensity={260}
        angle={0.45}
        penumbra={1}
        color="#fff3e2"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0002}
        shadow-normalBias={0.03}
      />
      <Spot position={[6, 3.5, 4]} target={[0, 0, 0]} intensity={70} angle={0.5} penumbra={1} color="#efe4d6" />
      <Spot position={[0, 5.5, -4]} target={[0, 0, 0.5]} intensity={110} angle={0.5} penumbra={0.8} color="#ffe9cc" />
      <Spot position={[0, 3, 5]} target={[0, 0.5, -7]} intensity={90} angle={0.75} penumbra={1} color="#f5ebdd" />

      {/* seamless backdrop */}
      <mesh geometry={cyc} receiveShadow>
        <meshStandardMaterial color={isMobile() ? '#c3c9dc' : '#d6c9b6'} roughness={0.96} side={THREE.DoubleSide} />
      </mesh>

      {/* hero camera on tripod */}
      <group>
        <CameraModel ref={cam} />
        <TripodHead />
      </group>

      {/* lights + props */}
      <LightStand position={[-3.6, 0.9, 2.6]} lookAt={[0.3, 0.4, 0]} />
      <LightStand position={[3.8, 1.3, 0.6]} lookAt={[-0.2, 0.2, 0]} size={[0.5, 2.6]} strip />
      <LightStand position={[-2.6, 2.2, -3.2]} lookAt={[0, 0, 0]} size={[0.9, 0.9]} />
      <RoundedBox args={[1.2, 0.6, 0.8]} radius={0.03} position={[2.6, FLOOR_Y + 0.3, -1.6]} rotation={[0, 0.4, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#b9a68c" roughness={0.8} />
      </RoundedBox>
      <RoundedBox args={[0.8, 0.4, 0.6]} radius={0.03} position={[2.75, FLOOR_Y + 0.8, -1.55]} rotation={[0, 0.2, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#cdbca3" roughness={0.8} />
      </RoundedBox>
      <mesh position={[-2.2, FLOOR_Y + 0.55, -2.8]} castShadow receiveShadow>
        <sphereGeometry args={[0.55, 48, 32]} />
        <meshPhysicalMaterial color="#0e0e0e" roughness={0.15} clearcoat={1} />
      </mesh>

      <Sparkles count={70} scale={[10, 5, 10]} size={1.6} speed={0.25} opacity={0.35} color="#f2e6d4" />
    </group>
  )
}

function TripodHead() {
  const legs = useMemo(() => legsBetween(new THREE.Vector3(0, -1.05, 0), 1.1, FLOOR_Y, Math.PI / 2), [])
  return (
    <group>
      <mesh position={[0, -1.0, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.26, 0.18, 32]} />
        <meshStandardMaterial color="#151515" metalness={0.7} roughness={0.4} />
      </mesh>
      {legs.map(({ mid, len, q }, i) => (
        <mesh key={i} position={mid} quaternion={q} castShadow>
          <cylinderGeometry args={[0.04, 0.03, len, 12]} />
          <meshStandardMaterial color="#1b1b1b" metalness={0.75} roughness={0.35} />
        </mesh>
      ))}
    </group>
  )
}
