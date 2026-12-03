import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { SpotLight } from '@react-three/drei'
import { scroll, dock, logoRect, range, easeInOut, isMobile } from '../store'
import { getAssets } from '../lib/assets'
import { makeParticleMaterial } from '../lib/materials'
import { sampleRealLogo, REAL_LOGO } from '../lib/textures'
import { PANELS } from './EditLab'

// Timing (overall scroll progress)
const FLY = [0.88, 0.94] // particles leave the edit-lab panels and form the logo
const REVEAL = [0.91, 0.95] // logo settles: shimmer calms, light comes up

export function LogoReveal({ labScale = 1 }) {
  const root = useRef()
  const points = useRef()
  const spot = useRef()
  const pool = useRef()
  const assets = getAssets()
  const { gl, camera, size } = useThree()
  const [target] = useState(() => new THREE.Object3D())

  const { geometry, material } = useMemo(() => {
    const N = isMobile() ? 6000 : 11000
    const { positions: ends, colors: rgb } = sampleRealLogo(N)
    // starts: spread over the edit-lab panels, weighted by area
    const panels = PANELS
    const areas = panels.map((p) => p.size[0] * p.size[1] * (p.key === 'chrome' ? 0.6 : 1))
    const total = areas.reduce((a, b) => a + b, 0)
    const starts = new Float32Array(N * 3)
    const rand = new Float32Array(N * 4)
    const colors = new Float32Array(N * 3)
    const col = new THREE.Color()
    for (let i = 0; i < N; i++) {
      let r = Math.random() * total
      let k = 0
      while (r > areas[k] && k < areas.length - 1) r -= areas[k++]
      const p = panels[k]
      starts[i * 3] = p.pos[0] + (Math.random() - 0.5) * p.size[0]
      starts[i * 3 + 1] = p.pos[1] + (Math.random() - 0.5) * p.size[1]
      starts[i * 3 + 2] = p.pos[2] + 0.02
      rand.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4)
      // the logo's own colours (leaf greens/blues, white wordmark), dimmed a
      // touch because the shader boosts them and blends additively
      col.setRGB(rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]).convertSRGBToLinear().multiplyScalar(0.62)
      colors.set([col.r, col.g, col.b], i * 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(ends, 3))
    g.setAttribute('aStart', new THREE.BufferAttribute(starts, 3))
    g.setAttribute('aRand', new THREE.BufferAttribute(rand, 4))
    g.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 12)
    const m = makeParticleMaterial()
    m.uniforms.uSize.value = isMobile() ? 13.5 : 12.5
    return { geometry: g, material: m }
  }, [assets])

  // logo corners in local space, reused every frame for the screen rect
  const corners = useMemo(() => {
    const w = REAL_LOGO.worldW / 2
    const h = REAL_LOGO.worldH / 2
    return [new THREE.Vector3(-w, -h, 0), new THREE.Vector3(w, -h, 0), new THREE.Vector3(-w, h, 0), new THREE.Vector3(w, h, 0)]
  }, [])
  const tmp = useMemo(() => new THREE.Vector3(), [])

  useLayoutEffect(() => {
    spot.current.target = target
  }, [target])

  useFrame((state, dt) => {
    const p = scroll.progress
    // particle logo fades out once the host page takes over the hand-off
    dock.value = THREE.MathUtils.damp(dock.value, dock.target, 9, Math.min(dt, 1 / 20))
    root.current.visible = p > FLY[0] && dock.value < 0.995
    if (!root.current.visible) {
      logoRect.valid = false
      return
    }
    const t = state.clock.elapsedTime

    const fly = range(p, FLY[0], FLY[1])
    const reveal = easeInOut(range(p, REVEAL[0], REVEAL[1]))
    const hand = 1 - dock.value
    material.uniforms.uProgress.value = fly
    material.uniforms.uTime.value = t
    material.uniforms.uPR.value = gl.getPixelRatio()
    material.uniforms.uStartScale.value = labScale
    material.uniforms.uFade.value = (1 - reveal * 0.12) * hand
    points.current.visible = fly > 0

    const light = range(p, 0.9, 0.96) * hand
    spot.current.intensity = light * 70
    spot.current.children?.forEach?.((c) => c.material && (c.material.opacity = light * 0.3))
    pool.current.material.opacity = light * 0.45

    // screen-space rect of the logo, so the host page can place its crisp
    // logo exactly on top of the particles before flying it to the navbar
    root.current.updateWorldMatrix(true, false)
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    for (const c of corners) {
      tmp.copy(c).applyMatrix4(root.current.matrixWorld).project(camera)
      const x = (tmp.x * 0.5 + 0.5) * size.width
      const y = (-tmp.y * 0.5 + 0.5) * size.height
      minX = Math.min(minX, x)
      maxX = Math.max(maxX, x)
      minY = Math.min(minY, y)
      maxY = Math.max(maxY, y)
    }
    logoRect.left = minX
    logoRect.top = minY
    logoRect.width = maxX - minX
    logoRect.height = maxY - minY
    logoRect.valid = fly >= 1
  })

  return (
    <group ref={root} visible={false}>
      <points ref={points} geometry={geometry} material={material} frustumCulled={false} renderOrder={10} />
      <primitive object={target} position={[0, -0.5, 0]} />
      <SpotLight
        ref={spot}
        position={[0, 5.5, 2.2]}
        angle={0.42}
        penumbra={0.8}
        distance={14}
        attenuation={9}
        anglePower={4}
        intensity={0}
        color="#d4f7cf"
        opacity={0.3}
        volumetric
      />
      <mesh ref={pool} position={[0, -1.75, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9, 6]} />
        <meshBasicMaterial map={assets.glow} transparent opacity={0} toneMapped={false} depthWrite={false} blending={THREE.AdditiveBlending} color="#163820" />
      </mesh>
    </group>
  )
}
