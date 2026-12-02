import { makeCanvas, FONT_SANS } from './textures'

// Shared palette for the "Edit Lab" interface
const C = {
  panel: '#222224',
  panelEdge: 'rgba(255,255,255,0.09)',
  text: '#ece5da',
  dim: '#8d887f',
  faint: '#5f5b55',
  accent: '#69c45b',
}

function rr(g, x, y, w, h, r) {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
}

function panelBase(g, w, h, title) {
  g.clearRect(0, 0, w, h)
  rr(g, 1, 1, w - 2, h - 2, 14)
  g.fillStyle = C.panel
  g.fill()
  g.strokeStyle = C.panelEdge
  g.lineWidth = 2
  g.stroke()
  if (title) {
    g.font = `600 18px ${FONT_SANS}`
    g.fillStyle = C.text
    g.textBaseline = 'middle'
    g.textAlign = 'left'
    g.fillText(title, 20, 30)
    g.fillStyle = C.dim
    g.textAlign = 'right'
    g.fillText('≡', w - 20, 30)
    g.textAlign = 'left'
    g.fillStyle = 'rgba(255,255,255,0.06)'
    g.fillRect(0, 54, w, 2)
  }
}

/* ---------------- Main application chrome (7 x 4 world units) ---------------- */
export const CHROME = { W: 2048, H: 1170, worldW: 7, worldH: 4 }

export function drawChrome() {
  const { W, H } = CHROME
  const u = W / CHROME.worldW
  const [c, g] = makeCanvas(W, H)
  rr(g, 0, 0, W, H, 24)
  g.fillStyle = '#1b1b1d'
  g.fill()
  g.save()
  g.clip()
  // title / menu bar
  g.fillStyle = '#242426'
  g.fillRect(0, 0, W, 48)
  ;['#5d5a55', '#6e675e', '#8a7f70'].forEach((col, i) => {
    g.beginPath()
    g.arc(30 + i * 24, 24, 7, 0, Math.PI * 2)
    g.fillStyle = col
    g.fill()
  })
  rr(g, 112, 11, 28, 26, 6)
  g.fillStyle = '#2f2c28'
  g.fill()
  g.strokeStyle = C.accent
  g.lineWidth = 1.5
  g.stroke()
  g.font = `600 13px ${FONT_SANS}`
  g.fillStyle = C.accent
  g.textBaseline = 'middle'
  g.fillText('Ps', 117, 25)
  g.font = `500 17px ${FONT_SANS}`
  g.fillStyle = '#bdb6ab'
  let x = 164
  ;['File', 'Edit', 'Image', 'Layer', 'Type', 'Select', 'Filter', '3D', 'View', 'Window', 'Help'].forEach((m) => {
    g.fillText(m, x, 25)
    x += g.measureText(m).width + 30
  })
  g.textAlign = 'right'
  g.fillStyle = C.accent
  g.fillText('Liro Studios Workspace  ▾', W - 30, 25)
  g.textAlign = 'left'

  // options bar
  g.fillStyle = '#1f1f21'
  g.fillRect(0, 48, W, 46)
  g.fillStyle = 'rgba(255,255,255,0.05)'
  g.fillRect(0, 93, W, 1)
  g.font = `400 15px ${FONT_SANS}`
  g.fillStyle = C.dim
  g.fillText('Feather: 0 px        ☐ Anti-alias        Style: Normal  ▾        Width:  ⇄  Height:        Select and Mask…', 90, 71)

  // toolbar
  const dockX = (1.7 + 3.5) * u
  g.fillStyle = '#202022'
  g.fillRect(0, 94, 66, H - 94 - 34)
  g.strokeStyle = '#a39d93'
  g.fillStyle = '#a39d93'
  g.lineWidth = 2
  const tools = 12
  for (let i = 0; i < tools; i++) {
    const ty = 128 + i * 50
    const tx = 33
    if (i === 4) {
      rr(g, 9, ty - 20, 48, 40, 8)
      g.fillStyle = '#35322e'
      g.fill()
      g.fillStyle = '#a39d93'
    }
    g.beginPath()
    switch (i) {
      case 0:
        g.moveTo(tx - 10, ty - 10); g.lineTo(tx + 8, ty); g.lineTo(tx, ty + 2); g.lineTo(tx + 6, ty + 11); g.stroke(); break
      case 1:
        g.setLineDash([4, 3]); g.strokeRect(tx - 11, ty - 9, 22, 18); g.setLineDash([]); break
      case 2:
        g.ellipse(tx, ty - 2, 11, 8, 0, 0, Math.PI * 2); g.moveTo(tx - 6, ty + 5); g.lineTo(tx - 8, ty + 12); g.stroke(); break
      case 3:
        g.moveTo(tx - 6, ty - 12); g.lineTo(tx - 6, ty + 6); g.lineTo(tx + 12, ty + 6); g.moveTo(tx - 12, ty - 6); g.lineTo(tx + 6, ty - 6); g.lineTo(tx + 6, ty + 12); g.stroke(); break
      case 4:
        g.moveTo(tx - 10, ty + 10); g.lineTo(tx + 8, ty - 8); g.stroke(); g.beginPath(); g.arc(tx + 9, ty - 9, 4, 0, Math.PI * 2); g.fill(); break
      case 5:
        g.arc(tx, ty - 4, 7, 0, Math.PI * 2); g.moveTo(tx - 10, ty + 10); g.lineTo(tx + 10, ty + 10); g.stroke(); break
      case 6:
        g.save(); g.translate(tx, ty); g.rotate(-0.6); g.strokeRect(-11, -6, 22, 12); g.restore(); break
      case 7: {
        const gr = g.createLinearGradient(tx - 11, 0, tx + 11, 0)
        gr.addColorStop(0, '#a39d93'); gr.addColorStop(1, '#2a2a2c')
        g.fillStyle = gr; g.fillRect(tx - 11, ty - 8, 22, 16); g.fillStyle = '#a39d93'; break
      }
      case 8:
        g.font = `600 22px ${FONT_SANS}`; g.textAlign = 'center'; g.fillText('T', tx, ty + 1); g.textAlign = 'left'; break
      case 9:
        g.moveTo(tx, ty - 12); g.lineTo(tx + 9, ty + 6); g.lineTo(tx - 9, ty + 6); g.closePath(); g.stroke(); break
      case 10:
        g.arc(tx - 2, ty - 2, 8, 0, Math.PI * 2); g.moveTo(tx + 4, ty + 4); g.lineTo(tx + 11, ty + 11); g.stroke(); break
      default:
        g.strokeRect(tx - 10, ty - 8, 20, 16); break
    }
  }
  g.fillStyle = '#f2ece2'
  g.fillRect(14, H - 150, 26, 26)
  g.fillStyle = '#0d0d0d'
  g.strokeStyle = '#555'
  g.fillRect(26, H - 136, 26, 26)
  g.strokeRect(26, H - 136, 26, 26)

  // document tab + rulers + canvas area
  g.fillStyle = '#29292b'
  g.fillRect(66, 94, 640, 38)
  g.font = `400 15px ${FONT_SANS}`
  g.fillStyle = '#d6cfc4'
  g.fillText('LIRO_hero_final.psd @ 66.7% (Brand Grade, RGB/16*)   ×', 84, 114)
  g.fillStyle = '#141415'
  g.fillRect(66, 132, dockX - 66, H - 132 - 34)
  g.fillStyle = '#1e1e20'
  g.fillRect(66, 132, dockX - 66, 18)
  g.fillRect(66, 132, 18, H - 132 - 34)
  g.fillStyle = '#4a4742'
  for (let rx = 90; rx < dockX; rx += 12) g.fillRect(rx, rx % 60 < 12 ? 138 : 144, 1, rx % 60 < 12 ? 12 : 6)
  for (let ry = 156; ry < H - 34; ry += 12) g.fillRect(ry % 60 < 12 ? 70 : 76, ry, ry % 60 < 12 ? 12 : 6, 1)

  // photo drop-shadow placeholder (the real photo floats above this)
  const px0 = (-2.225 + 3.5) * u
  const py0 = (2 - 1.2) * u
  const pw = 3.75 * u
  const ph = 2.5 * u
  g.save()
  g.shadowColor = 'rgba(0,0,0,0.7)'
  g.shadowBlur = 50
  g.shadowOffsetY = 18
  g.fillStyle = '#0c0c0c'
  g.fillRect(px0, py0, pw, ph)
  g.restore()
  // marching-ants selection
  g.setLineDash([10, 8])
  g.strokeStyle = 'rgba(255,255,255,0.35)'
  g.lineWidth = 1.5
  g.strokeRect(px0 - 10, py0 - 10, pw + 20, ph + 20)
  g.setLineDash([])

  // dock
  g.fillStyle = '#1f1f21'
  g.fillRect(dockX, 94, W - dockX, H - 94 - 34)
  g.fillStyle = 'rgba(255,255,255,0.05)'
  g.fillRect(dockX, 94, 1, H - 128)

  // status bar
  g.fillStyle = '#18181a'
  g.fillRect(0, H - 34, W, 34)
  g.font = `400 14px ${FONT_SANS}`
  g.fillStyle = '#7d786f'
  g.fillText('66.67%        Doc: 48.2M / 112.6M        sRGB IEC61966-2.1 (16bpc)        6000 × 4000 px', 84, H - 17)
  g.textAlign = 'right'
  g.fillStyle = C.accent
  g.fillText('●  Synced to Liro Cloud', W - 30, H - 17)
  g.textAlign = 'left'
  g.restore()
  rr(g, 1, 1, W - 2, H - 2, 24)
  g.strokeStyle = 'rgba(255,255,255,0.1)'
  g.lineWidth = 2
  g.stroke()
  return c
}

/* ---------------- Layers panel ---------------- */
export const LAYERS = [
  { name: 'Brand Grade', sub: 'Color Lookup · 82%', type: 'adj', icon: 'grade' },
  { name: 'Curves 1', sub: 'Adjustment', type: 'adj', icon: 'curve' },
  { name: 'Dodge & Burn', sub: 'Soft Light', type: 'photo' },
  { name: 'Frequency Retouch', sub: 'Smart Object', type: 'photo' },
  { name: 'Raw Shot · 0247', sub: 'Background', type: 'photo', lock: true },
]
export const LAYERS_SIZE = { W: 512, H: 592, rowY: 140, rowH: 74 }

export function drawLayers(c, photo, active = 1) {
  const { W, H, rowY, rowH } = LAYERS_SIZE
  const g = c.getContext('2d')
  panelBase(g, W, H)
  g.textBaseline = 'middle'
  g.font = `600 18px ${FONT_SANS}`
  g.fillStyle = C.text
  g.fillText('Layers', 20, 30)
  g.font = `500 17px ${FONT_SANS}`
  g.fillStyle = C.faint
  g.fillText('Channels', 104, 30)
  g.fillText('Paths', 202, 30)
  g.fillStyle = C.accent
  g.fillRect(20, 50, 58, 3)
  g.fillStyle = 'rgba(255,255,255,0.06)'
  g.fillRect(0, 56, W, 2)
  g.font = `400 15px ${FONT_SANS}`
  g.fillStyle = C.dim
  g.fillText('Normal  ▾', 20, 84)
  g.textAlign = 'right'
  g.fillText('Opacity:  100%  ▾', W - 20, 84)
  g.fillText('Fill:  100%  ▾', W - 20, 112)
  g.textAlign = 'left'
  g.fillText('Lock:', 20, 112)
  for (let i = 0; i < 4; i++) {
    g.strokeStyle = C.faint
    g.lineWidth = 1.5
    g.strokeRect(68 + i * 26, 104, 16, 16)
  }
  g.fillStyle = 'rgba(255,255,255,0.06)'
  g.fillRect(0, 130, W, 2)

  LAYERS.forEach((L, i) => {
    const y = rowY + i * rowH
    if (i === active) {
      rr(g, 8, y + 2, W - 16, rowH - 6, 9)
      g.fillStyle = 'rgba(216,195,165,0.17)'
      g.fill()
      g.strokeStyle = 'rgba(216,195,165,0.55)'
      g.lineWidth = 1.5
      g.stroke()
    }
    const cy = y + rowH / 2 - 1
    // eye
    g.strokeStyle = C.dim
    g.lineWidth = 1.8
    g.beginPath()
    g.ellipse(30, cy, 10, 6, 0, 0, Math.PI * 2)
    g.stroke()
    g.beginPath()
    g.arc(30, cy, 2.6, 0, Math.PI * 2)
    g.fillStyle = C.dim
    g.fill()
    // thumbnail
    let tx = 52
    if (L.type === 'photo') {
      g.drawImage(photo, tx, cy - 26, 78, 52)
      g.strokeStyle = 'rgba(255,255,255,0.25)'
      g.lineWidth = 1
      g.strokeRect(tx, cy - 26, 78, 52)
      tx += 92
    } else {
      rr(g, tx, cy - 24, 48, 48, 6)
      g.fillStyle = '#2d2b28'
      g.fill()
      g.strokeStyle = C.accent
      g.lineWidth = 2
      g.beginPath()
      if (L.icon === 'curve') {
        g.moveTo(tx + 8, cy + 16)
        g.bezierCurveTo(tx + 22, cy + 14, tx + 26, cy - 14, tx + 40, cy - 16)
      } else {
        g.arc(tx + 24, cy, 13, 0, Math.PI * 2)
        g.stroke()
        g.beginPath()
        g.arc(tx + 24, cy, 13, -Math.PI / 2, Math.PI / 2)
        g.fillStyle = C.accent
        g.fill()
      }
      g.stroke()
      tx += 56
      g.fillStyle = '#f1ece4'
      g.fillRect(tx, cy - 24, 48, 48)
      const mg = g.createRadialGradient(tx + 24, cy, 2, tx + 24, cy, 26)
      mg.addColorStop(0, 'rgba(0,0,0,0.0)')
      mg.addColorStop(1, 'rgba(0,0,0,0.65)')
      g.fillStyle = mg
      g.fillRect(tx, cy - 24, 48, 48)
      tx += 62
    }
    g.font = `500 17px ${FONT_SANS}`
    g.fillStyle = i === active ? '#fff8ee' : C.text
    g.fillText(L.name, tx, cy - 9)
    g.font = `400 13px ${FONT_SANS}`
    g.fillStyle = '#77726a'
    g.fillText(L.sub, tx, cy + 13)
    if (L.lock) {
      g.strokeStyle = C.dim
      g.lineWidth = 1.6
      g.strokeRect(W - 40, cy - 2, 14, 11)
      g.beginPath()
      g.arc(W - 33, cy - 3, 5, Math.PI, 0)
      g.stroke()
    }
  })
  // bottom bar
  g.fillStyle = 'rgba(255,255,255,0.06)'
  g.fillRect(0, H - 52, W, 2)
  g.font = `italic 600 16px ${FONT_SANS}`
  g.fillStyle = C.dim
  const icons = ['⛓', 'fx', '◐', '◑', '▢', '+', '🗑']
  icons.forEach((ic, i) => {
    g.textAlign = 'center'
    g.fillText(ic === '🗑' ? '⌫' : ic, W - 40 - (icons.length - 1 - i) * 52, H - 25)
  })
  g.textAlign = 'left'
}

/* ---------------- Curves (Properties) panel ---------------- */
export const CURVES_SIZE = { W: 512, H: 480, gx: 56, gy: 136, gw: 400, gh: 296 }

function catmull(pts, steps = 18) {
  const out = []
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(i - 1, 0)]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[Math.min(i + 2, pts.length - 1)]
    for (let s = 0; s < steps; s++) {
      const t = s / steps
      const t2 = t * t
      const t3 = t2 * t
      const f = (a, b, c2, d) => 0.5 * (2 * b + (-a + c2) * t + (2 * a - 5 * b + 4 * c2 - d) * t2 + (-a + 3 * b - 3 * c2 + d) * t3)
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])])
    }
  }
  out.push(pts[pts.length - 1])
  return out
}

export function curvePoints(s) {
  return [
    [0, 0.02 * s],
    [0.25, 0.25 - 0.075 * s],
    [0.75, 0.75 + 0.09 * s],
    [1, 1 - 0.02 * s],
  ]
}

export function photoHistogram(photo, bins = 96) {
  const [c, g] = makeCanvas(180, 120)
  g.drawImage(photo, 0, 0, 180, 120)
  const d = g.getImageData(0, 0, 180, 120).data
  const h = new Float32Array(bins)
  for (let i = 0; i < d.length; i += 4) {
    const l = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255
    h[Math.min(bins - 1, Math.floor(l * bins))] += 1
  }
  const max = Math.max(...h)
  for (let i = 0; i < bins; i++) h[i] = Math.pow(h[i] / max, 0.6)
  void c
  return h
}

export function drawCurves(c, s, hist, dragging) {
  const { W, H, gx, gy, gw, gh } = CURVES_SIZE
  const g = c.getContext('2d')
  panelBase(g, W, H, 'Properties')
  g.textBaseline = 'middle'
  g.strokeStyle = C.accent
  g.lineWidth = 2
  g.beginPath()
  g.moveTo(22, 94)
  g.bezierCurveTo(30, 92, 34, 78, 42, 76)
  g.stroke()
  g.font = `600 16px ${FONT_SANS}`
  g.fillStyle = C.text
  g.fillText('Curves', 52, 86)
  g.font = `400 15px ${FONT_SANS}`
  g.fillStyle = C.dim
  g.textAlign = 'right'
  g.fillText('Preset:  Custom  ▾', W - 20, 86)
  g.textAlign = 'left'
  rr(g, 20, 104, 74, 24, 5)
  g.strokeStyle = C.faint
  g.lineWidth = 1.2
  g.stroke()
  g.fillText('RGB  ▾', 30, 117)
  g.textAlign = 'right'
  g.fillText('Auto', W - 20, 117)
  g.textAlign = 'left'

  const X = (x) => gx + x * gw
  const Y = (y) => gy + gh - y * gh
  g.fillStyle = '#161617'
  g.fillRect(gx, gy, gw, gh)
  // histogram
  g.beginPath()
  g.moveTo(gx, gy + gh)
  hist.forEach((v, i) => g.lineTo(X(i / (hist.length - 1)), Y(v * 0.85)))
  g.lineTo(gx + gw, gy + gh)
  g.closePath()
  g.fillStyle = 'rgba(205,192,174,0.16)'
  g.fill()
  // grid
  g.strokeStyle = 'rgba(255,255,255,0.07)'
  g.lineWidth = 1
  for (let i = 1; i < 4; i++) {
    g.beginPath()
    g.moveTo(X(i / 4), gy)
    g.lineTo(X(i / 4), gy + gh)
    g.moveTo(gx, Y(i / 4))
    g.lineTo(gx + gw, Y(i / 4))
    g.stroke()
  }
  g.strokeRect(gx, gy, gw, gh)
  g.setLineDash([4, 5])
  g.strokeStyle = 'rgba(255,255,255,0.16)'
  g.beginPath()
  g.moveTo(X(0), Y(0))
  g.lineTo(X(1), Y(1))
  g.stroke()
  g.setLineDash([])

  const drawCurve = (pts, color, width) => {
    const pp = catmull(pts)
    g.beginPath()
    pp.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(Math.min(1, Math.max(0, y)))) : g.moveTo(X(x), Y(y))))
    g.strokeStyle = color
    g.lineWidth = width
    g.stroke()
  }
  if (s > 0.01) {
    drawCurve([[0, 0], [0.25, 0.25 + 0.035 * s], [0.75, 0.75 + 0.05 * s], [1, 1]], `rgba(232,128,104,${0.55 * s})`, 1.6)
    drawCurve([[0, 0.03 * s], [0.25, 0.25 - 0.045 * s], [0.75, 0.75 - 0.06 * s], [1, 0.97]], `rgba(120,156,232,${0.55 * s})`, 1.6)
  }
  const pts = curvePoints(s)
  drawCurve(pts, '#f3ece1', 2.6)
  pts.forEach(([x, y], i) => {
    const sz = i === 2 && dragging ? 13 : 10
    g.fillStyle = i === 2 && dragging ? C.accent : '#161617'
    g.strokeStyle = '#f3ece1'
    g.lineWidth = 2
    g.fillRect(X(x) - sz / 2, Y(y) - sz / 2, sz, sz)
    g.strokeRect(X(x) - sz / 2, Y(y) - sz / 2, sz, sz)
  })
  // gradient bars
  let gr = g.createLinearGradient(gx, 0, gx + gw, 0)
  gr.addColorStop(0, '#000')
  gr.addColorStop(1, '#fff')
  g.fillStyle = gr
  g.fillRect(gx, gy + gh + 9, gw, 9)
  gr = g.createLinearGradient(0, gy + gh, 0, gy)
  gr.addColorStop(0, '#000')
  gr.addColorStop(1, '#fff')
  g.fillStyle = gr
  g.fillRect(gx - 18, gy, 9, gh)
  g.font = `400 14px ${FONT_SANS}`
  g.fillStyle = C.dim
  g.fillText(`Input:  191        Output:  ${Math.round(pts[2][1] * 255)}`, gx, H - 22)
}

/* ---------------- Colour grading wheels ---------------- */
export const GRADING_SIZE = { W: 512, H: 360 }

export function drawGrading(c, s) {
  const { W, H } = GRADING_SIZE
  const g = c.getContext('2d')
  panelBase(g, W, H, 'Color Grading')
  const wheels = [
    { label: 'Shadows', x: 96, ang: 200, amt: 0.38 },
    { label: 'Midtones', x: 256, ang: 28, amt: 0.22 },
    { label: 'Highlights', x: 416, ang: 42, amt: 0.48 },
  ]
  const cy = 182
  const R = 64
  wheels.forEach((wh) => {
    g.save()
    g.beginPath()
    g.arc(wh.x, cy, R, 0, Math.PI * 2)
    g.clip()
    if (g.createConicGradient) {
      const cg = g.createConicGradient(0, wh.x, cy)
      for (let i = 0; i <= 12; i++) cg.addColorStop(i / 12, `hsl(${i * 30}, 38%, 52%)`)
      g.fillStyle = cg
    } else g.fillStyle = '#6b665e'
    g.fillRect(wh.x - R, cy - R, R * 2, R * 2)
    const rg = g.createRadialGradient(wh.x, cy, 0, wh.x, cy, R)
    rg.addColorStop(0, 'rgba(38,38,40,1)')
    rg.addColorStop(0.75, 'rgba(38,38,40,0.55)')
    rg.addColorStop(1, 'rgba(38,38,40,0.15)')
    g.fillStyle = rg
    g.fillRect(wh.x - R, cy - R, R * 2, R * 2)
    g.restore()
    g.strokeStyle = 'rgba(255,255,255,0.18)'
    g.lineWidth = 1.5
    g.beginPath()
    g.arc(wh.x, cy, R, 0, Math.PI * 2)
    g.stroke()
    g.beginPath()
    g.moveTo(wh.x - 6, cy)
    g.lineTo(wh.x + 6, cy)
    g.moveTo(wh.x, cy - 6)
    g.lineTo(wh.x, cy + 6)
    g.stroke()
    const a = (wh.ang * Math.PI) / 180
    const dx = wh.x + Math.cos(a) * R * wh.amt * s
    const dy = cy - Math.sin(a) * R * wh.amt * s
    g.beginPath()
    g.arc(dx, dy, 7, 0, Math.PI * 2)
    g.fillStyle = '#fff'
    g.fill()
    g.strokeStyle = '#111'
    g.lineWidth = 2
    g.stroke()
    g.font = `500 15px ${FONT_SANS}`
    g.fillStyle = C.dim
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(wh.label, wh.x, cy + R + 28)
    g.fillStyle = 'rgba(255,255,255,0.12)'
    g.fillRect(wh.x - 52, cy + R + 56, 104, 3)
    g.beginPath()
    g.arc(wh.x - 52 + 104 * (0.5 + 0.18 * s * (wh.amt - 0.3) * 4), cy + R + 57.5, 6, 0, Math.PI * 2)
    g.fillStyle = '#d6d0c6'
    g.fill()
    g.textAlign = 'left'
  })
}

/* ---------------- Floating info chip ---------------- */
export const INFO_SIZE = { W: 512, H: 208 }

export function drawInfo(hist) {
  const { W, H } = INFO_SIZE
  const [c, g] = makeCanvas(W, H)
  panelBase(g, W, H)
  g.font = `600 17px ${FONT_SANS}`
  g.fillStyle = C.text
  g.textBaseline = 'middle'
  g.fillText('Histogram', 20, 28)
  const gx = 20
  const gy = 50
  const gw = 260
  const gh = 130
  g.fillStyle = '#161617'
  g.fillRect(gx, gy, gw, gh)
  const cols = ['rgba(230,120,100,0.45)', 'rgba(140,200,140,0.35)', 'rgba(120,150,230,0.45)']
  cols.forEach((col, k) => {
    g.beginPath()
    g.moveTo(gx, gy + gh)
    hist.forEach((v, i) => {
      const shift = (k - 1) * 4
      const idx = Math.max(0, Math.min(hist.length - 1, i - shift))
      g.lineTo(gx + (i / (hist.length - 1)) * gw, gy + gh - hist[idx] * gh * 0.9)
    })
    g.lineTo(gx + gw, gy + gh)
    g.fillStyle = col
    g.fill()
  })
  g.font = `400 15px ${FONT_SANS}`
  const rows = [
    ['R', '226'],
    ['G', '208'],
    ['B', '186'],
    ['f/', '2.8'],
    ['ISO', '100'],
  ]
  rows.forEach(([k, v], i) => {
    g.fillStyle = C.dim
    g.fillText(k, 306, 62 + i * 27)
    g.fillStyle = C.text
    g.textAlign = 'right'
    g.fillText(v, W - 24, 62 + i * 27)
    g.textAlign = 'left'
  })
  return c
}
