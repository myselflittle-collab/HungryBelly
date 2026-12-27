import { useEffect, useRef } from 'react'
import { createFluid } from './fluidGL.js'
import Smoke from './Smoke.jsx'

const BAR = 124, LIP = 40 // header bar height and room below it for the sauce edge and its shadow
const KETCHUP = ['#C21A10', '#B3150C', '#CF2316', '#A9120A']
const MAYO = '#FFF7EA', MUSTARD = '#EDB12E'

// Paint the "untouched" sauce: ketchup ground with mayonnaise lettering, mustard underline (colour + height maps)
function paintBase(root, cssW, cssH, dpr) {
  const C = document.createElement('canvas'), Hc = document.createElement('canvas')
  C.width = Hc.width = Math.round(cssW * dpr); C.height = Hc.height = Math.round(cssH * dpr)
  const c = C.getContext('2d'), h = Hc.getContext('2d')
  c.scale(dpr, dpr); h.scale(dpr, dpr)
  c.fillStyle = KETCHUP[0]; c.fillRect(0, 0, cssW, cssH)
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 90; i++) {
    const x = rnd() * cssW, y = rnd() * cssH, r = 30 + rnd() * 140, g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, KETCHUP[1 + (i % 3)] + '99'); g.addColorStop(1, KETCHUP[1 + (i % 3)] + '00'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2)
  }
  h.fillStyle = '#4c4c4c'; h.fillRect(0, 0, cssW, cssH)
  const box = root.getBoundingClientRect()
  const rect = (el) => { const r = el.getBoundingClientRect(); return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height } }
  const textAt = (el, colour, hval, ctxs) => {
    const cs = getComputedStyle(el), r = rect(el), font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
    for (const [g, fill] of ctxs) {
      g.font = font; g.textBaseline = 'alphabetic'
      const m = g.measureText(el.textContent), base = r.y + (r.h - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent
      g.fillStyle = fill; g.strokeStyle = fill; g.lineJoin = 'round'; g.lineWidth = parseFloat(cs.fontSize) * 0.05
      g.fillText(el.textContent, r.x, base); g.strokeText(el.textContent, r.x, base)
    }
  }
  // mayo text: soft rounded edge in the height map so it stands up from the sauce
  h.filter = 'blur(1.4px)'
  root.querySelectorAll('[data-mayo]').forEach((el) => textAt(el, MAYO, 1, [[c, MAYO], [h, '#ffffff']]))
  // Book Dine: a mayo pill with the words left in ketchup
  const bk = root.querySelector('[data-pill]')
  if (bk) {
    const r = rect(bk), rr = r.h / 2
    for (const [g, fill] of [[c, MAYO], [h, '#f2f2f2']]) { g.fillStyle = fill; g.beginPath(); g.roundRect(r.x, r.y, r.w, r.h, rr); g.fill() }
    root.querySelectorAll('[data-pilltext]').forEach((el) => textAt(el, KETCHUP[0], 0.3, [[c, KETCHUP[0]], [h, '#5a5a5a']]))
  }
  // mustard underline under "Belly"
  const ul = root.querySelector('[data-mustard]')
  if (ul) {
    const r = rect(ul), y = r.y + r.h + 4
    for (const [g, fill, wd] of [[c, MUSTARD, 6], [h, '#e8e8e8', 6]]) { g.strokeStyle = fill; g.lineWidth = wd; g.lineCap = 'round'; g.beginPath(); g.moveTo(r.x + 2, y + 3); g.quadraticCurveTo(r.x + r.w * 0.45, y - 3, r.x + r.w - 4, y) ; g.stroke() }
  }
  h.filter = 'none'
  return { C, Hc }
}

// Icons drawn in mayo: the inline SVG is re-coloured and painted into both maps
async function paintIcons(root, base, dpr) {
  const box = root.getBoundingClientRect()
  const jobs = [...root.querySelectorAll('[data-mayo-icon]')].map((svg) => new Promise((res) => {
    const r = svg.getBoundingClientRect(), x = r.left - box.left, y = r.top - box.top
    const src = svg.outerHTML.replace(/(stroke|fill)="(?!none)[^"]*"/g, '$1="#FFF7EA"').replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')
    const img = new Image()
    img.onload = () => {
      for (const [cv, f] of [[base.C, null], [base.Hc, 'brightness(3) grayscale(1) blur(1px)']]) { const g = cv.getContext('2d'); g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0); if (f) g.filter = f; g.drawImage(img, x, y, r.width, r.height); g.restore() }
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
    const dpr = Math.min(1.5, window.devicePixelRatio || 1)
    let raf, last = performance.now(), t = 0, built = false, alive = true
    const build = async () => {
      const w = root.clientWidth, hgt = BAR + LIP
      fluid.setup(w, hgt, dpr)
      const base = paintBase(root, w, hgt, dpr); await paintIcons(root, base, dpr)
      if (!alive) return
      fluid.setBase(base.C, base.Hc); built = true; root.classList.add('fluid-ready')
    }
    document.fonts.ready.then(build)
    let rt; const onResize = () => { clearTimeout(rt); rt = setTimeout(build, 150) }
    window.addEventListener('resize', onResize)
    // finger in the sauce
    let px = null
    const onMove = (e) => {
      const r = root.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
      if (px && built) {
        const dx = x - px.x, dy = y - px.y, d = Math.hypot(dx, dy)
        const n = Math.min(8, Math.ceil(d / 14))
        for (let i = 1; i <= n; i++) fluid.splat(px.x + (dx * i) / n, px.y + (dy * i) / n, dx / n, dy / n, Math.min(0.09, 0.012 + d * 0.0011) / n * 2)
      }
      px = { x, y }
    }
    const onLeave = () => (px = null)
    root.addEventListener('pointermove', onMove); root.addEventListener('pointerleave', onLeave)
    const frame = (now) => {
      const dt = Math.min(1 / 30, (now - last) / 1000); last = now; t += dt
      if (built) fluid.step(dt, t, BAR, still ? 0 : 1)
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
