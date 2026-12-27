import { useEffect, useRef } from 'react'
import { createFluid } from './fluidGL.js'
import Smoke from './Smoke.jsx'
import { paintLayers, drawBurger } from './paintBurger.js'

const BAR = 124, LIP = 40 // header bar height and room below it for the sauce edge and its shadow
const KETCHUP = ['#C21A10', '#B3150C', '#CF2316', '#A9120A']
const MAYO = '#FFF7EA', MUSTARD = '#EDB12E'

// Paint the "untouched" sauce as two maps: the ketchup itself (colour), and a material map where
// red = mayonnaise and green = mustard. The simulation moves the materials; the ketchup only dents and levels.
function paintBase(root, cssW, cssH, dpr) {
  const K = document.createElement('canvas'), M = document.createElement('canvas')
  K.width = M.width = Math.round(cssW * dpr); K.height = M.height = Math.round(cssH * dpr)
  const c = K.getContext('2d'), m = M.getContext('2d')
  c.scale(dpr, dpr); m.scale(dpr, dpr)
  c.fillStyle = KETCHUP[0]; c.fillRect(0, 0, cssW, cssH)
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 90; i++) {
    const x = rnd() * cssW, y = rnd() * cssH, r = 30 + rnd() * 140, g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, KETCHUP[1 + (i % 3)] + '99'); g.addColorStop(1, KETCHUP[1 + (i % 3)] + '00'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2)
  }
  m.fillStyle = '#000'; m.fillRect(0, 0, cssW, cssH)
  const box = root.getBoundingClientRect()
  const rect = (el) => { const r = el.getBoundingClientRect(); return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height } }
  const textAt = (el, fill) => {
    const cs = getComputedStyle(el), r = rect(el)
    m.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; m.textBaseline = 'alphabetic'
    const t = m.measureText(el.textContent), base = r.y + (r.h - (t.fontBoundingBoxAscent + t.fontBoundingBoxDescent)) / 2 + t.fontBoundingBoxAscent
    m.fillStyle = fill; m.strokeStyle = fill; m.lineJoin = 'round'; m.lineWidth = parseFloat(cs.fontSize) * 0.05
    m.fillText(el.textContent, r.x, base); m.strokeText(el.textContent, r.x, base)
    if (fill === '#ff0000') { // one rectangle per letter, so each can rise on its own
      const txt = el.textContent, top = base - t.actualBoundingBoxAscent - 3, bot = base + Math.max(4, t.actualBoundingBoxDescent) + 3
      for (let i = 0; i < txt.length; i++) { if (txt[i] === ' ') continue; const x0 = r.x + m.measureText(txt.slice(0, i)).width - 2, x1 = r.x + m.measureText(txt.slice(0, i + 1)).width + 2; letters.push([x0, top, x1, bot]) }
    }
  }
  const letters = []
  m.filter = 'blur(0.55px)'
  root.querySelectorAll('[data-mayo]').forEach((el) => textAt(el, '#ff0000'))
  const bk = root.querySelector('[data-pill]')
  if (bk) { const r = rect(bk); letters.push([r.x - 3, r.y - 3, r.x + r.w + 3, r.y + r.h + 3]); m.fillStyle = '#ff0000'; m.beginPath(); m.roundRect(r.x, r.y, r.w, r.h, r.h / 2); m.fill(); root.querySelectorAll('[data-pilltext]').forEach((el) => textAt(el, '#000000')) }
  const ul = root.querySelector('[data-mustard]')
  if (ul) { const r = rect(ul), y = r.y + r.h + 4; letters.push([r.x - 4, y - 7, r.x + r.w + 2, y + 9]); m.strokeStyle = '#00ff00'; m.lineWidth = 6; m.lineCap = 'round'; m.beginPath(); m.moveTo(r.x + 2, y + 3); m.quadraticCurveTo(r.x + r.w * 0.45, y - 3, r.x + r.w - 4, y); m.stroke() }
  m.filter = 'none'
  root.querySelectorAll('[data-mayo-icon]').forEach((s) => { const r = rect(s); letters.push([r.x - 3, r.y - 3, r.x + r.w + 3, r.y + r.h + 3]) })
  return { C: K, Hc: M, letters }
}

// Icons drawn in mayo: the inline SVG is re-coloured and painted into both maps
async function paintIcons(root, base, dpr) {
  const box = root.getBoundingClientRect()
  const jobs = [...root.querySelectorAll('[data-mayo-icon]')].map((svg) => new Promise((res) => {
    const r = svg.getBoundingClientRect(), x = r.left - box.left, y = r.top - box.top
    const src = svg.outerHTML.replace(/(stroke|fill)="(?!none)[^"]*"/g, '$1="#ff0000"').replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')
    const img = new Image()
    img.onload = () => {
      const g = base.Hc.getContext('2d'); g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.filter = 'blur(0.8px)'; g.drawImage(img, x, y, r.width, r.height); g.restore()
      res()
    }
    img.onerror = res
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src)
  }))
  await Promise.all(jobs)
}

export default function KetchupHeader({ children, smokeFrom }) {
  const wrap = useRef(null), cv = useRef(null), fallback = useRef(null)
  useEffect(() => {
    const root = wrap.current, still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const fluid = createFluid(cv.current)
    if (!fluid) { root.classList.add('no-fluid'); return }
    const dpr = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1))
    let raf, last = performance.now(), t = 0, built = false, alive = true, bRect = null, LR = [], LP = null, LD = [], LS = null, wasIdle = true
    const bs = { tx: 0, ty: 0, vx: 0, vy: 0, kx: 0, ky: 0, film: 0 }
    const BS = 256, bcv = document.createElement('canvas'); bcv.width = bcv.height = BS; const bctx = bcv.getContext('2d'); let layers = null
    const build = async () => {
      const w = root.clientWidth, hgt = BAR + LIP
      fluid.setup(w, hgt, dpr)
      const base = paintBase(root, w, hgt, dpr); await paintIcons(root, base, dpr)
      if (!alive) return
      const bEl = root.querySelector('.hb-burger')
      if (bEl) { const br = bEl.getBoundingClientRect(), hb = root.getBoundingClientRect(); bRect = [br.left - hb.left, br.top - hb.top, br.width, br.height]; if (!layers) layers = paintLayers(); drawBurger(bctx, layers, { x: 0, y: 1, m: 0 }, BS); fluid.setBurger(bcv, bRect) }
      LR = base.letters
      fluid.setLetters(LR.map(([x0, y0, x1, y1]) => [x0 / w, 1 - y1 / hgt, x1 / w, 1 - y0 / hgt]))
      LP = new Float32Array(LR.length).fill(1); LD = new Array(LR.length).fill(false); LS = new Float32Array(LR.length).fill(-1)
      fluid.setBase(base.C, base.Hc); built = true; root.classList.add('fluid-ready')
    }
    document.fonts.ready.then(build)
    let rt; const onResize = () => { clearTimeout(rt); rt = setTimeout(build, 150) }
    window.addEventListener('resize', onResize)
    // finger in the sauce
    let px = null, lastMove = -10
    const onMove = (e) => {
      lastMove = performance.now() / 1000
      { const r = root.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; LR.forEach(([x0, y0, x1, y1], i) => { const dx = Math.max(x0 - x, 0, x - x1), dy = Math.max(y0 - y, 0, y - y1); if (dx * dx + dy * dy < 46 * 46) LD[i] = true }) }
      const r = root.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
      if (px && built) {
        const dx = x - px.x, dy = y - px.y, d = Math.hypot(dx, dy)
        if (bRect) { const cx = bRect[0] + bRect[2] / 2, cy = bRect[1] + bRect[3] / 2, dist = Math.hypot(x - cx, y - cy), f = Math.exp(-dist / 320) * 0.0042; bs.kx += dx * f; bs.ky += dy * f }
        const n = Math.min(8, Math.ceil(d / 14))
        for (let i = 1; i <= n; i++) fluid.splat(px.x + (dx * i) / n, px.y + (dy * i) / n, dx / n, dy / n, Math.min(0.09, 0.012 + d * 0.0011) / n * 2)
      }
      px = { x, y }
    }
    const onLeave = () => (px = null)
    root.addEventListener('pointermove', onMove); root.addEventListener('pointerleave', onLeave)
    const frame = (now) => {
      const dt = Math.min(1 / 30, (now - last) / 1000); last = now; t += dt
      // the burger floats; pointer motion pushes it into a damped rocking, like a boat on swell
      bs.kx *= Math.exp(-dt * 5); bs.ky *= Math.exp(-dt * 5)
      bs.vx += (bs.kx * 40 - bs.tx * 26) * dt - bs.vx * 2.2 * dt; bs.vy += (bs.ky * 40 - bs.ty * 26) * dt - bs.vy * 2.2 * dt
      bs.tx += bs.vx * dt; bs.ty += bs.vy * dt
      let m = Math.hypot(bs.tx, bs.ty); if (m > 1) { bs.tx /= m; bs.ty /= m; m = 1 }
      bs.film = Math.max(bs.film * Math.exp(-dt * 0.9), m)
      if (built && bRect && layers) {
        const dir = m > 1e-4 ? [bs.tx / m, bs.ty / m] : [0, 1]
        const geo = drawBurger(bctx, layers, { x: dir[0], y: dir[1], m }, BS)
        fluid.setBurger(bcv)
        fluid.setBurgerState({ wash: m, washAng: Math.atan2(dir[1], dir[0]), film: bs.film * 0.9, bun: [geo.bunX, geo.bunY, geo.bunR], shOff: [0.03 + dir[0] * m * 0.06, 0.04 + dir[1] * m * 0.06] })
        // the rocking hull pushes the sauce around it
        const sp = Math.hypot(bs.vx, bs.vy)
        if (sp > 0.05) { const cx = bRect[0] + bRect[2] / 2, cy = bRect[1] + bRect[3] / 2, R = bRect[2] * 0.47; fluid.splat(cx + dir[0] * R, cy + dir[1] * R, bs.vx * 2.2, bs.vy * 2.2, 0) }
      }
      const since = now / 1000 - lastMove, idle = Math.min(1, Math.max(0, (since - 0.3) / 0.35))
      // letters stay fully present (pop-up restoration removed; fade-back restore is in the fluid)
      if (LP) {
        fluid.setLetterP(LP)
      }
      if (built) fluid.step(dt, t, BAR, still ? 0 : 1, idle)
      if (!still) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    if (still) setTimeout(() => built && fluid.step(1 / 60, 0, BAR, 0), 600)
    return () => { alive = false; cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); root.removeEventListener('pointermove', onMove); root.removeEventListener('pointerleave', onLeave) }
  }, [])
  return (
    <header className="hb-header" ref={wrap}>
      <canvas ref={cv} className="hb-fluid" aria-hidden="true" style={{ height: BAR + LIP }} />
      <Smoke host={wrap} from={smokeFrom} height={BAR} />
      {children}
    </header>
  )
}
