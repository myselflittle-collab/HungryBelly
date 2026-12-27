import { useEffect, useRef } from 'react'

// Realistic smoke: many soft noise-textured puffs that rise with buoyancy, curl, spread, rotate and thin out.
// The pointer pushes the smoke aside. `from` is a list of CSS selectors whose boxes emit smoke.
function puffSprite(size = 128) {
  const c = document.createElement('canvas'); c.width = c.height = size
  const g = c.getContext('2d'), img = g.createImageData(size, size)
  const rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647 })()
  const grid = Array.from({ length: 4 }, (_, o) => { const n = 4 << o; return { n, v: Array.from({ length: (n + 1) * (n + 1) }, rnd) } })
  const val = (gr, x, y) => { const n = gr.n, fx = x * n, fy = y * n, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy, s = (a) => a * a * (3 - 2 * a)
    const at = (i, j) => gr.v[Math.min(n, j) * (n + 1) + Math.min(n, i)]
    return (at(ix, iy) * (1 - s(tx)) + at(ix + 1, iy) * s(tx)) * (1 - s(ty)) + (at(ix, iy + 1) * (1 - s(tx)) + at(ix + 1, iy + 1) * s(tx)) * s(ty) }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size, v = y / size, dx = u - 0.5, dy = v - 0.5, d = Math.sqrt(dx * dx + dy * dy) * 2
    let n = 0, a = 0.5; for (const gr of grid) { n += val(gr, u, v) * a; a *= 0.5 }
    const fall = Math.max(0, 1 - d), alpha = Math.pow(fall, 1.6) * Math.max(0, n * 1.5 - 0.35)
    const i = (y * size + x) * 4; img.data[i] = 245; img.data[i + 1] = 240; img.data[i + 2] = 236; img.data[i + 3] = Math.min(255, alpha * 255)
  }
  g.putImageData(img, 0, 0); return c
}

export default function Smoke({ host, from = [], height = 124 }) {
  const ref = useRef(null)
  useEffect(() => {
    const root = host.current, cv = ref.current, ctx = cv.getContext('2d')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(2, window.devicePixelRatio || 1), sprite = puffSprite()
    let W = 0, raf, last = performance.now(), srcs = [], P = [], ptr = null, acc = []
    const measure = () => {
      W = root.clientWidth; cv.width = W * dpr; cv.height = height * dpr; cv.style.width = W + 'px'; cv.style.height = height + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const b = root.getBoundingClientRect()
      srcs = from.map(([sel, rate, spread]) => { const el = root.querySelector(sel); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height, rate, spread } }).filter(Boolean)
      acc = srcs.map(() => 0)
    }
    document.fonts.ready.then(measure); window.addEventListener('resize', measure)
    const onMove = (e) => { const b = root.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; ptr = ptr ? { x, y, vx: x - ptr.x, vy: y - ptr.y } : { x, y, vx: 0, vy: 0 } }
    const onLeave = () => (ptr = null)
    root.addEventListener('pointermove', onMove); root.addEventListener('pointerleave', onLeave)
    const spawn = (s) => P.push({ x: s.x + Math.random() * s.w, y: s.y + s.h * (0.25 + Math.random() * 0.35), vx: (Math.random() - 0.5) * 8, vy: -(14 + Math.random() * 18),
      r: 10 + Math.random() * 10 * s.spread, gr: 16 + Math.random() * 22, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.6, age: 0, life: 2.6 + Math.random() * 2, a: 0.26 + Math.random() * 0.18, ph: Math.random() * 100 })
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      srcs.forEach((s, i) => { acc[i] += dt * s.rate; while (acc[i] > 1) { acc[i]--; spawn(s) } })
      ctx.clearRect(0, 0, W, height)
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i]; p.age += dt
        const k = p.age / p.life
        if (k >= 1 || p.y + p.r < -30) { P.splice(i, 1); continue }
        // buoyancy, gentle curling turbulence, air drag
        p.vy -= 22 * dt * (1 - k)
        p.vx += (Math.sin(p.ph + p.age * 1.7 + p.y * 0.04) * 26 + Math.sin(p.ph * 0.7 + p.age * 3.1) * 12) * dt
        p.vx *= 1 - 0.9 * dt; p.vy *= 1 - 0.35 * dt
        if (ptr) { const dx = p.x - ptr.x, dy = p.y - ptr.y, d2 = dx * dx + dy * dy; if (d2 < 9000) { const f = (1 - d2 / 9000) * 6; p.vx += ptr.vx * f * dt * 8 + dx * f * dt * 0.6; p.vy += ptr.vy * f * dt * 8 + dy * f * dt * 0.6 } }
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.r += p.gr * dt * (1 - k * 0.5)
        const a = p.a * Math.min(1, k * 5) * Math.pow(1 - k, 1.4)
        ctx.globalAlpha = a; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.drawImage(sprite, -p.r, -p.r, p.r * 2, p.r * 2); ctx.restore()
      }
      ctx.globalAlpha = 1
      if (ptr) { ptr.vx *= 0.8; ptr.vy *= 0.8 }
      if (!still) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', measure); root.removeEventListener('pointermove', onMove); root.removeEventListener('pointerleave', onLeave) }
  }, [])
  return <canvas ref={ref} className="hb-smoke" aria-hidden="true" />
}
