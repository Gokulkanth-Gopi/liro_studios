import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { EffectComposer, Bloom, ChromaticAberration, Vignette, Noise, ToneMapping } from '@react-three/postprocessing'
import { BlendFunction, ToneMappingMode } from 'postprocessing'
import { scroll, bump, range, isMobile } from '../store'

const BASE = new THREE.Vector2(0.0004, 0.0004)

export function Effects() {
  const ca = useRef()
  const bloom = useRef()

  useFrame(() => {
    const p = scroll.progress
    // refraction fringing peaks inside the lens, with a spike at the glass
    const lens = bump(p, 0.25, 0.3, 0.45, 0.52)
    const glass = Math.exp(-(((scroll.camZ - 0.95) / 0.7) ** 2))
    const speed = Math.min(scroll.speed, 40) / 40
    const amt = 0.0004 + lens * 0.0022 + glass * 0.005 + speed * lens * 0.0018
    ca.current?.offset.set(amt, amt * 0.6)
    if (bloom.current) bloom.current.intensity = 0.75 + lens * 0.6 + range(p, 0.93, 1) * 0.5
  })

  return (
    <EffectComposer multisampling={0}>
      <Bloom ref={bloom} mipmapBlur luminanceThreshold={0.9} luminanceSmoothing={0.2} intensity={0.8} radius={0.75} />
      <ChromaticAberration ref={ca} offset={BASE} radialModulation modulationOffset={0.25} blendFunction={BlendFunction.NORMAL} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.25} darkness={0.75} />
      <Noise opacity={0.035} premultiply blendFunction={BlendFunction.SCREEN} />
    </EffectComposer>
  )
}
