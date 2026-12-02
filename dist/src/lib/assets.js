import * as THREE from 'three'
import { drawPhoto, drawHud, toTexture, ribs, labelTexture, makeLogoCanvas, radialGlow } from './textures'
import { drawChrome, drawInfo, photoHistogram } from './uiTextures'

// Built once, after web fonts are ready, and shared by every scene.
let cache = null

export function getAssets() {
  if (cache) return cache
  const photoCanvas = drawPhoto()
  const photo = toTexture(photoCanvas)
  const hist = photoHistogram(photoCanvas)

  const ribTex = toTexture(ribs(), { srgb: false })
  ribTex.wrapS = ribTex.wrapT = THREE.RepeatWrapping

  const logoText = makeLogoCanvas({ mark: false, text: true })
  const logoTextEmissive = toTexture(logoText)
  const logoTextAlpha = toTexture(logoText, { srgb: false })

  cache = {
    photoCanvas,
    photo,
    hist,
    hud: toTexture(drawHud()),
    ribs: ribTex,
    brandLabel: toTexture(labelTexture('LIRO STUDIO', { font: '600 52px "Cormorant Garamond", serif', spacing: 10, color: '#69c45b' })),
    chrome: toTexture(drawChrome()),
    info: toTexture(drawInfo(hist)),
    logoFull: makeLogoCanvas({ mark: true, text: true }),
    logoTextEmissive,
    logoTextAlpha,
    glow: toTexture(radialGlow()),
  }
  return cache
}
