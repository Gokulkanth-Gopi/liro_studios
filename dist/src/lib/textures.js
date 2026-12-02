import * as THREE from 'three'
import { BRAND } from '../config'

export const FONT_SERIF = '"Cormorant Garamond", "Times New Roman", serif'
export const FONT_SANS = '"Inter", "Helvetica Neue", Arial, sans-serif'

export function makeCanvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d', { willReadFrequently: false })]
}

export function toTexture(canvas, { srgb = true, anisotropy = 8 } = {}) {
  const t = new THREE.CanvasTexture(canvas)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = anisotropy
  t.needsUpdate = true
  return t
}

export function spacedText(g, text, x, y, spacing, align = 'center') {
  const chars = [...text]
  const widths = chars.map((ch) => g.measureText(ch).width)
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1)
  let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x
  const prev = g.textAlign
  g.textAlign = 'left'
  chars.forEach((ch, i) => {
    g.fillText(ch, cx, y)
    cx += widths[i] + spacing
  })
  g.textAlign = prev
  return total
}

function softShadow(g, x, y, rx, ry, a) {
  g.save()
  g.translate(x, y)
  g.scale(1, ry / rx)
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx)
  gr.addColorStop(0, `rgba(62,46,30,${a})`)
  gr.addColorStop(0.55, `rgba(62,46,30,${a * 0.45})`)
  gr.addColorStop(1, 'rgba(62,46,30,0)')
  g.fillStyle = gr
  g.fillRect(-rx, -rx, rx * 2, rx * 2)
  g.restore()
}

/* ------------------------------------------------------------------ */
/* The "hero photo": a minimal still-life product shot, drawn by hand  */
/* ------------------------------------------------------------------ */
export function drawPhoto(w = 1800, h = 1200) {
  const [c, g] = makeCanvas(w, h)

  // seamless paper backdrop
  let gr = g.createLinearGradient(0, 0, 0, h)
  gr.addColorStop(0, '#ad9b84')
  gr.addColorStop(0.5, '#ddd0be')
  gr.addColorStop(0.72, '#d6c8b4')
  gr.addColorStop(1, '#a48f76')
  g.fillStyle = gr
  g.fillRect(0, 0, w, h)

  // key-light falloff
  gr = g.createRadialGradient(w * 0.68, h * 0.28, 0, w * 0.68, h * 0.28, w * 0.75)
  gr.addColorStop(0, 'rgba(255,250,240,0.8)')
  gr.addColorStop(0.45, 'rgba(255,245,230,0.2)')
  gr.addColorStop(1, 'rgba(255,245,230,0)')
  g.fillStyle = gr
  g.fillRect(0, 0, w, h)

  const floor = h * 0.72

  // arch
  const ax = w * 0.13
  const aw = w * 0.29
  const atop = h * 0.12
  softShadow(g, ax + aw * 0.62, floor + 6, aw * 0.75, 40, 0.28)
  g.beginPath()
  g.moveTo(ax, floor)
  g.lineTo(ax, atop + aw / 2)
  g.arc(ax + aw / 2, atop + aw / 2, aw / 2, Math.PI, 0)
  g.lineTo(ax + aw, floor)
  g.closePath()
  gr = g.createLinearGradient(ax, 0, ax + aw, 0)
  gr.addColorStop(0, '#9b8770')
  gr.addColorStop(0.6, '#b8a389')
  gr.addColorStop(1, '#cdb99f')
  g.fillStyle = gr
  g.fill()
  // inner arch
  g.beginPath()
  const iw = aw * 0.56
  const ix = ax + (aw - iw) / 2
  g.moveTo(ix, floor)
  g.lineTo(ix, atop + aw * 0.22 + iw / 2)
  g.arc(ix + iw / 2, atop + aw * 0.22 + iw / 2, iw / 2, Math.PI, 0)
  g.lineTo(ix + iw, floor)
  g.closePath()
  gr = g.createLinearGradient(0, atop, 0, floor)
  gr.addColorStop(0, '#8f7b64')
  gr.addColorStop(1, '#a79279')
  g.fillStyle = gr
  g.fill()

  // plinth
  const px = w * 0.6
  const pr = w * 0.13
  const ptop = h * 0.56
  const pbot = h * 0.8
  const ery = pr * 0.2
  softShadow(g, px - pr * 0.45, pbot + 4, pr * 1.9, ery * 1.6, 0.42)
  g.beginPath()
  g.moveTo(px - pr, ptop)
  g.lineTo(px - pr, pbot)
  g.ellipse(px, pbot, pr, ery, 0, Math.PI, 0, true)
  g.lineTo(px + pr, ptop)
  g.closePath()
  gr = g.createLinearGradient(px - pr, 0, px + pr, 0)
  gr.addColorStop(0, '#bfae97')
  gr.addColorStop(0.55, '#f0e8dc')
  gr.addColorStop(0.8, '#e3d7c6')
  gr.addColorStop(1, '#b6a48c')
  g.fillStyle = gr
  g.fill()
  g.beginPath()
  g.ellipse(px, ptop, pr, ery, 0, 0, Math.PI * 2)
  gr = g.createLinearGradient(0, ptop - ery, 0, ptop + ery)
  gr.addColorStop(0, '#f7f1e8')
  gr.addColorStop(1, '#e6dacb')
  g.fillStyle = gr
  g.fill()

  // glossy black sphere
  const R = h * 0.125
  const cx = px - pr * 0.08
  const cy = ptop - R * 0.9
  softShadow(g, cx - R * 0.35, ptop + 2, R * 1.15, ery * 0.7, 0.55)
  g.save()
  g.beginPath()
  g.arc(cx, cy, R, 0, Math.PI * 2)
  g.clip()
  gr = g.createRadialGradient(cx + R * 0.3, cy - R * 0.38, R * 0.05, cx, cy, R * 1.05)
  gr.addColorStop(0, '#5a544d')
  gr.addColorStop(0.28, '#211e1b')
  gr.addColorStop(0.85, '#0a0908')
  gr.addColorStop(1, '#14110f')
  g.fillStyle = gr
  g.fillRect(cx - R, cy - R, R * 2, R * 2)
  // floor bounce
  gr = g.createLinearGradient(0, cy + R, 0, cy)
  gr.addColorStop(0, 'rgba(232,214,190,0.45)')
  gr.addColorStop(0.5, 'rgba(232,214,190,0)')
  g.fillStyle = gr
  g.fillRect(cx - R, cy - R, R * 2, R * 2)
  // rim
  gr = g.createRadialGradient(cx - R * 0.25, cy + R * 0.1, R * 0.8, cx - R * 0.25, cy + R * 0.1, R * 1.25)
  gr.addColorStop(0, 'rgba(255,240,220,0)')
  gr.addColorStop(1, 'rgba(255,240,220,0.35)')
  g.fillStyle = gr
  g.fillRect(cx - R, cy - R, R * 2, R * 2)
  g.restore()
  // specular
  gr = g.createRadialGradient(cx + R * 0.36, cy - R * 0.42, 0, cx + R * 0.36, cy - R * 0.42, R * 0.24)
  gr.addColorStop(0, 'rgba(255,255,255,0.95)')
  gr.addColorStop(0.3, 'rgba(255,255,255,0.35)')
  gr.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = gr
  g.fillRect(cx - R, cy - R, R * 2, R * 2)

  // small matte sphere on the floor
  const r2 = h * 0.055
  const sx = w * 0.4
  const sy = floor + h * 0.09 - r2
  softShadow(g, sx - r2 * 0.6, sy + r2, r2 * 1.6, r2 * 0.35, 0.45)
  gr = g.createRadialGradient(sx + r2 * 0.4, sy - r2 * 0.4, 0, sx, sy, r2)
  gr.addColorStop(0, '#f6eee3')
  gr.addColorStop(0.7, '#cdbba3')
  gr.addColorStop(1, '#a8937a')
  g.fillStyle = gr
  g.beginPath()
  g.arc(sx, sy, r2, 0, Math.PI * 2)
  g.fill()

  // film grain
  const img = g.getImageData(0, 0, w, h)
  const d = img.data
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 12
    d[i] += n
    d[i + 1] += n
    d[i + 2] += n
  }
  g.putImageData(img, 0, 0)

  // lens vignette
  gr = g.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, w * 0.68)
  gr.addColorStop(0, 'rgba(20,14,8,0)')
  gr.addColorStop(1, 'rgba(20,14,8,0.42)')
  g.fillStyle = gr
  g.fillRect(0, 0, w, h)
  return c
}

/* ------------------------------------------------------------------ */
/* Camera LCD playback HUD                                             */
/* ------------------------------------------------------------------ */
export function drawHud(w = 1200, h = 800) {
  const [c, g] = makeCanvas(w, h)
  g.fillStyle = 'rgba(255,255,255,0.9)'
  g.strokeStyle = 'rgba(255,255,255,0.85)'
  g.font = `500 30px ${FONT_SANS}`
  g.textBaseline = 'middle'
  // top bar
  const tb = g.createLinearGradient(0, 0, 0, 90)
  tb.addColorStop(0, 'rgba(0,0,0,0.55)')
  tb.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = tb
  g.fillRect(0, 0, w, 90)
  g.fillStyle = 'rgba(255,255,255,0.92)'
  g.fillText('▶  100-0247', 36, 44)
  g.textAlign = 'center'
  g.fillText('RAW  ·  4:3', w / 2, 44)
  g.textAlign = 'right'
  g.fillText('0247 / 1200', w - 120, 44)
  // battery
  g.lineWidth = 3
  g.strokeRect(w - 96, 30, 52, 28)
  g.fillRect(w - 42, 38, 5, 12)
  g.fillRect(w - 91, 35, 38, 18)
  // bottom bar
  const bb = g.createLinearGradient(0, h - 110, 0, h)
  bb.addColorStop(0, 'rgba(0,0,0,0)')
  bb.addColorStop(1, 'rgba(0,0,0,0.6)')
  g.fillStyle = bb
  g.fillRect(0, h - 110, w, 110)
  g.fillStyle = 'rgba(255,255,255,0.92)'
  g.textAlign = 'left'
  const items = ['M', '1/250', 'F2.8', 'ISO 100', '±0.0', '85mm']
  let x = 36
  items.forEach((it) => {
    g.fillText(it, x, h - 44)
    x += g.measureText(it).width + 44
  })
  g.textAlign = 'right'
  g.fillStyle = '#70c6e1'
  g.fillText('LIRO_0247.CR3', w - 36, h - 44)
  // focus point
  g.strokeStyle = 'rgba(160,230,170,0.95)'
  g.lineWidth = 4
  const fx = w * 0.585
  const fy = h * 0.37
  const fs = 46
  ;[
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].forEach(([sx, sy]) => {
    g.beginPath()
    g.moveTo(fx + sx * fs, fy + sy * fs - sy * 18)
    g.lineTo(fx + sx * fs, fy + sy * fs)
    g.lineTo(fx + sx * fs - sx * 18, fy + sy * fs)
    g.stroke()
  })
  // rule of thirds
  g.strokeStyle = 'rgba(255,255,255,0.14)'
  g.lineWidth = 2
  for (let i = 1; i < 3; i++) {
    g.beginPath()
    g.moveTo((w * i) / 3, 90)
    g.lineTo((w * i) / 3, h - 110)
    g.stroke()
    g.beginPath()
    g.moveTo(0, (h * i) / 3)
    g.lineTo(w, (h * i) / 3)
    g.stroke()
  }
  return c
}

/* ------------------------------------------------------------------ */
/* Logo: aperture mark + wordmark                                       */
/* ------------------------------------------------------------------ */
// Six-blade aperture. Returns polygons (in units of R) for each blade.
export function apertureBlades(R, { blades = 6, inner = 0.8, hex = 0.32, rot = Math.PI / 6 } = {}) {
  const Rc = R * inner
  const h = R * hex
  const H = []
  for (let i = 0; i < blades; i++) {
    const a = rot + (i * Math.PI * 2) / blades
    H.push([Math.cos(a) * h, Math.sin(a) * h])
  }
  const Q = []
  for (let i = 0; i < blades; i++) {
    const P = H[(i + 1) % blades]
    const prev = H[i]
    let dx = P[0] - prev[0]
    let dy = P[1] - prev[1]
    const len = Math.hypot(dx, dy)
    dx /= len
    dy /= len
    const b = P[0] * dx + P[1] * dy
    const cc = P[0] * P[0] + P[1] * P[1] - Rc * Rc
    const t = -b + Math.sqrt(b * b - cc)
    Q.push([P[0] + dx * t, P[1] + dy * t])
  }
  const polys = []
  for (let i = 0; i < blades; i++) {
    const poly = [H[(i + 1) % blades], Q[i]]
    const q1 = Q[(i + 1) % blades]
    const a0 = Math.atan2(Q[i][1], Q[i][0])
    let a1 = Math.atan2(q1[1], q1[0])
    while (a1 < a0) a1 += Math.PI * 2
    const steps = 14
    for (let k = 1; k < steps; k++) {
      const a = a0 + ((a1 - a0) * k) / steps
      poly.push([Math.cos(a) * Rc, Math.sin(a) * Rc])
    }
    poly.push(q1)
    // shrink toward centroid to open hairline gaps between blades
    const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length
    const cy = poly.reduce((s, p) => s + p[1], 0) / poly.length
    polys.push(poly.map(([x, y]) => [cx + (x - cx) * 0.93, cy + (y - cy) * 0.93]))
  }
  return polys
}

export const LOGO = {
  W: 1024,
  H: 640,
  worldW: 4.4,
  markX: 512,
  markY: 222,
  markR: 150,
  ringInner: 0.885,
}
LOGO.scale = LOGO.W / LOGO.worldW
LOGO.markWorld = [0, (LOGO.H / 2 - LOGO.markY) / LOGO.scale]
LOGO.markWorldR = LOGO.markR / LOGO.scale

export function makeLogoCanvas({ mark = true, text = true } = {}) {
  const [c, g] = makeCanvas(LOGO.W, LOGO.H)
  g.fillStyle = '#fff'
  if (mark) {
    const { markX: cx, markY: cy, markR: R } = LOGO
    g.beginPath()
    g.arc(cx, cy, R, 0, Math.PI * 2)
    g.moveTo(cx + R * LOGO.ringInner, cy)
    g.arc(cx, cy, R * LOGO.ringInner, 0, Math.PI * 2, true)
    g.fill('evenodd')
    apertureBlades(R).forEach((poly) => {
      g.beginPath()
      poly.forEach(([x, y], i) => (i ? g.lineTo(cx + x, cy - y) : g.moveTo(cx + x, cy - y)))
      g.closePath()
      g.fill()
    })
  }
  if (text) {
    g.textBaseline = 'alphabetic'
    g.font = `500 116px ${FONT_SERIF}`
    spacedText(g, BRAND.name, 512, 510, 26)
    g.font = `500 22px ${FONT_SANS}`
    g.fillStyle = 'rgba(255,255,255,0.8)'
    spacedText(g, BRAND.tagline, 512, 572, 8)
  }
  return c
}

// Random points on the opaque pixels of a canvas, mapped to logo world space.
export function sampleLogo(canvas, count) {
  const g = canvas.getContext('2d')
  const { width: w, height: h } = canvas
  const d = g.getImageData(0, 0, w, h).data
  const pool = []
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      if (d[(y * w + x) * 4 + 3] > 140) pool.push(x, y)
    }
  }
  const out = new Float32Array(count * 3)
  const n = pool.length / 2
  for (let i = 0; i < count; i++) {
    const k = Math.floor(Math.random() * n)
    const x = pool[k * 2] + Math.random() - 0.5
    const y = pool[k * 2 + 1] + Math.random() - 0.5
    out[i * 3] = (x - w / 2) / LOGO.scale
    out[i * 3 + 1] = (h / 2 - y) / LOGO.scale
    out[i * 3 + 2] = (Math.random() - 0.5) * 0.04
  }
  return out
}

/* ------------------------------------------------------------------ */
/* Small utility textures                                              */
/* ------------------------------------------------------------------ */
export function radialGlow(size = 256, inner = 'rgba(255,246,232,1)', outer = 'rgba(255,246,232,0)') {
  const [c, g] = makeCanvas(size, size)
  const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  gr.addColorStop(0, inner)
  gr.addColorStop(1, outer)
  g.fillStyle = gr
  g.fillRect(0, 0, size, size)
  return c
}

// Fine vertical ribs, used as a bump map for lens focus rings and tunnel walls.
export function ribs(w = 512, h = 16, count = 96) {
  const [c, g] = makeCanvas(w, h)
  g.fillStyle = '#000'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#fff'
  const step = w / count
  for (let i = 0; i < count; i++) g.fillRect(i * step, 0, step * 0.5, h)
  return c
}

export function labelTexture(text, { font = `600 64px ${FONT_SERIF}`, w = 512, h = 128, spacing = 14, color = '#69c45b' } = {}) {
  const [c, g] = makeCanvas(w, h)
  g.fillStyle = color
  g.font = font
  g.textBaseline = 'middle'
  spacedText(g, text, w / 2, h / 2 + 4, spacing)
  return c
}

/* ------------------------------------------------------------------ */
/* Real brand logo (public/liro-logo.png)                              */
/* ------------------------------------------------------------------ */
// Loaded once before the scene mounts (see App.jsx) so particles can form the
// actual Liro Studios logo, which the host page then docks into its navbar.
let realLogo = null

export function loadRealLogo(src = `${import.meta.env.BASE_URL}liro-logo.png`) {
  return new Promise((resolve) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      realLogo = img
      resolve(img)
    }
    img.onerror = () => resolve(null)
    img.src = src
  })
}

// World-space size of the particle logo. Height follows the PNG's aspect ratio.
export const REAL_LOGO = { worldW: 3.9, aspect: 3295 / 884 }
REAL_LOGO.worldH = REAL_LOGO.worldW / REAL_LOGO.aspect

// Positions + colours sampled from the logo's opaque pixels, centred on 0,0.
export function sampleRealLogo(count) {
  const W = 1400
  const H = Math.round(W / REAL_LOGO.aspect)
  const [c, g] = makeCanvas(W, H)
  if (realLogo) {
    g.drawImage(realLogo, 0, 0, W, H)
  } else {
    // fallback: the procedural wordmark, so the scene still resolves
    g.drawImage(makeLogoCanvas({ mark: true, text: true }), 0, 0, W, H)
  }
  const d = g.getImageData(0, 0, W, H).data
  const pool = []
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      if (d[(y * W + x) * 4 + 3] > 150) pool.push(x, y)
    }
  }
  const scale = W / REAL_LOGO.worldW
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const n = pool.length / 2
  for (let i = 0; i < count; i++) {
    const k = Math.floor(Math.random() * n)
    const px = pool[k * 2]
    const py = pool[k * 2 + 1]
    const o = (py * W + px) * 4
    positions[i * 3] = (px + Math.random() - 0.5 - W / 2) / scale
    positions[i * 3 + 1] = (H / 2 - (py + Math.random() - 0.5)) / scale
    positions[i * 3 + 2] = (Math.random() - 0.5) * 0.03
    colors[i * 3] = d[o] / 255
    colors[i * 3 + 1] = d[o + 1] / 255
    colors[i * 3 + 2] = d[o + 2] / 255
  }
  return { positions, colors }
}
