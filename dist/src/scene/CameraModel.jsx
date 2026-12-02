import { forwardRef, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBox, MeshTransmissionMaterial } from '@react-three/drei'
import { getAssets } from '../lib/assets'

// Barrel helper — cylinder rotated so its axis is z
function Tube({ r1, r2 = r1, len, z, mat, seg = 64 }) {
  return (
    <mesh position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]} material={mat}>
      <cylinderGeometry args={[r2, r1, len, seg, 1, true]} />
    </mesh>
  )
}

function Disc({ r, z, mat, inner = 0 }) {
  return (
    <mesh position={[0, 0, z]} material={mat}>
      <ringGeometry args={[inner, r, 64]} />
    </mesh>
  )
}

/**
 * Procedural full-frame camera. Lens points +z, LCD faces -z.
 * The lens barrel is open-ended so the scene camera can fly straight through it.
 */
export const CameraModel = forwardRef(function CameraModel({ screenRef, hudRef, showScreen = false, ...props }, ref) {
  const assets = getAssets()
  const group = useRef()

  const mats = useMemo(() => {
    const body = new THREE.MeshPhysicalMaterial({ color: '#141414', roughness: 0.42, metalness: 0.35, clearcoat: 0.35, clearcoatRoughness: 0.4 })
    const leather = new THREE.MeshStandardMaterial({ color: '#0d0d0d', roughness: 0.92, metalness: 0.0, bumpMap: assets.ribs, bumpScale: 0.6 })
    const chrome = new THREE.MeshStandardMaterial({ color: '#cfcac2', roughness: 0.18, metalness: 1 })
    const accent = new THREE.MeshStandardMaterial({ color: '#69c45b', roughness: 0.28, metalness: 0.9 })
    const barrel = new THREE.MeshStandardMaterial({ color: '#0f0f10', roughness: 0.55, metalness: 0.4, side: THREE.DoubleSide })
    const focus = new THREE.MeshStandardMaterial({ color: '#111', roughness: 0.8, metalness: 0.2, side: THREE.DoubleSide, bumpMap: assets.ribs.clone(), bumpScale: 2.5 })
    focus.bumpMap.repeat.set(1, 1)
    const coating = new THREE.MeshPhysicalMaterial({
      color: '#07070b',
      roughness: 0.04,
      metalness: 0.3,
      clearcoat: 1,
      iridescence: 1,
      iridescenceIOR: 1.8,
      iridescenceThicknessRange: [240, 820],
      side: THREE.DoubleSide,
    })
    return { body, leather, chrome, accent, barrel, focus, coating }
  }, [assets])

  useLayoutEffect(() => {
    group.current.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true
        o.receiveShadow = true
      }
    })
  }, [])

  const setRefs = (node) => {
    group.current = node
    if (typeof ref === 'function') ref(node)
    else if (ref) ref.current = node
  }

  return (
    <group ref={setRefs} {...props}>
      {/* body */}
      <RoundedBox args={[3, 1.9, 1]} radius={0.14} smoothness={5} material={mats.body} />
      {/* leatherette band */}
      <RoundedBox args={[3.02, 1.12, 1.02]} radius={0.06} smoothness={3} position={[0, -0.16, 0]} material={mats.leather} />
      {/* grip */}
      <RoundedBox args={[0.74, 1.86, 0.62]} radius={0.24} smoothness={5} position={[-1.08, -0.02, 0.5]} material={mats.leather} />
      {/* prism hump + eyecup */}
      <RoundedBox args={[1.15, 0.62, 0.95]} radius={0.12} smoothness={4} position={[0, 1.12, -0.02]} material={mats.body} />
      <RoundedBox args={[0.82, 0.52, 0.28]} radius={0.12} smoothness={4} position={[0, 1.12, -0.58]} material={mats.leather} />
      <mesh position={[0, 1.12, -0.73]}>
        <planeGeometry args={[0.52, 0.28]} />
        <meshPhysicalMaterial color="#020203" roughness={0.05} clearcoat={1} side={THREE.DoubleSide} />
      </mesh>
      {/* hot shoe */}
      <mesh position={[0, 1.46, 0]} material={mats.chrome}>
        <boxGeometry args={[0.5, 0.05, 0.42]} />
      </mesh>
      {/* brand plate */}
      <mesh position={[0, 1.2, 0.47]}>
        <planeGeometry args={[0.72, 0.18]} />
        <meshStandardMaterial map={assets.brandLabel} transparent metalness={0.6} roughness={0.3} />
      </mesh>
      {/* dials */}
      <mesh position={[0.95, 1.02, 0]} material={mats.body}>
        <cylinderGeometry args={[0.3, 0.3, 0.16, 48]} />
      </mesh>
      <mesh position={[0.95, 1.105, 0]} material={mats.accent}>
        <cylinderGeometry args={[0.24, 0.24, 0.02, 48]} />
      </mesh>
      <mesh position={[-1.08, 1.0, 0.46]} rotation={[0.25, 0, 0]} material={mats.chrome}>
        <cylinderGeometry args={[0.13, 0.13, 0.08, 32]} />
      </mesh>
      <mesh position={[-1.08, 0.97, 0.46]} rotation={[0.25, 0, 0]} material={mats.body}>
        <cylinderGeometry args={[0.2, 0.2, 0.05, 32]} />
      </mesh>
      <mesh position={[-0.62, 1.0, 0]} material={mats.body}>
        <cylinderGeometry args={[0.22, 0.22, 0.14, 40]} />
      </mesh>

      {/* --- lens --- */}
      <Tube r1={0.8} len={0.08} z={0.54} mat={mats.chrome} />
      <Disc r={0.8} inner={0.7} z={0.5} mat={mats.chrome} />
      <Tube r1={0.72} len={0.34} z={0.75} mat={mats.barrel} />
      <Tube r1={0.76} len={0.46} z={1.15} mat={mats.focus} seg={96} />
      <Tube r1={0.745} len={0.04} z={1.4} mat={mats.accent} />
      <Tube r1={0.7} r2={0.78} len={0.3} z={1.56} mat={mats.barrel} />
      <mesh position={[0, 0, 1.71]} material={mats.barrel}>
        <torusGeometry args={[0.76, 0.03, 16, 96]} />
      </mesh>
      <Disc r={0.76} inner={0.66} z={1.69} mat={mats.barrel} />
      {/* inner coated element */}
      <mesh position={[0, 0, 0.95]} rotation={[Math.PI / 2, 0, 0]} material={mats.coating}>
        <sphereGeometry args={[1.1, 64, 16, 0, Math.PI * 2, 0, 0.56]} />
      </mesh>
      {/* front glass — refractive with chromatic aberration */}
      <mesh position={[0, 0, 0.316]} rotation={[Math.PI / 2, 0, 0]}>
        <sphereGeometry args={[1.4, 64, 16, 0, Math.PI * 2, 0, 0.476]} />
        <MeshTransmissionMaterial
          transmissionSampler
          thickness={0.35}
          roughness={0}
          ior={1.5}
          chromaticAberration={0.6}
          anisotropicBlur={0.1}
          distortion={0.15}
          distortionScale={0.3}
          temporalDistortion={0.05}
          iridescence={0.7}
          iridescenceIOR={1.3}
          iridescenceThicknessRange={[100, 600]}
          color="#f3efe8"
          backside={false}
        />
      </mesh>

      {/* --- back: LCD + controls --- */}
      <RoundedBox args={[2.12, 1.44, 0.06]} radius={0.04} smoothness={3} position={[0.3, -0.1, -0.5]} material={mats.body} />
      <mesh ref={screenRef} position={[0.3, -0.1, -0.535]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1.95, 1.3]} />
        {showScreen ? <meshBasicMaterial map={assets.photo} toneMapped={false} /> : <meshStandardMaterial color="#050505" roughness={0.2} />}
      </mesh>
      {showScreen && (
        <mesh ref={hudRef} position={[0.3, -0.1, -0.538]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[1.95, 1.3]} />
          <meshBasicMaterial map={assets.hud} transparent toneMapped={false} opacity={0.9} />
        </mesh>
      )}
      {/* glass reflections over the LCD */}
      <mesh position={[0.3, -0.1, -0.542]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1.97, 1.32]} />
        <meshPhysicalMaterial color="#000" transparent opacity={0.18} roughness={0.06} metalness={0.2} clearcoat={1} />
      </mesh>
      {/* d-pad, buttons */}
      <mesh position={[-1.02, -0.32, -0.52]} rotation={[Math.PI / 2, 0, 0]} material={mats.body}>
        <cylinderGeometry args={[0.24, 0.24, 0.05, 40]} />
      </mesh>
      <mesh position={[-1.02, -0.32, -0.55]} rotation={[Math.PI / 2, 0, 0]} material={mats.accent}>
        <torusGeometry args={[0.2, 0.012, 8, 48]} />
      </mesh>
      <mesh position={[-1.02, -0.32, -0.55]} rotation={[Math.PI / 2, 0, 0]} material={mats.chrome}>
        <cylinderGeometry args={[0.07, 0.07, 0.03, 24]} />
      </mesh>
      {[0.32, 0.08, -0.76].map((y, i) => (
        <mesh key={i} position={[-1.02, y, -0.52]} rotation={[Math.PI / 2, 0, 0]} material={mats.body}>
          <cylinderGeometry args={[0.08, 0.08, 0.06, 24]} />
        </mesh>
      ))}
      <mesh position={[-0.9, 0.7, -0.52]} rotation={[Math.PI / 2, 0, 0]} material={mats.leather}>
        <cylinderGeometry args={[0.12, 0.12, 0.08, 24]} />
      </mesh>
    </group>
  )
})
