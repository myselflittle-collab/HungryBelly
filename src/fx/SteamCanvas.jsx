import { useEffect, useRef } from 'react'
import { reduced } from '../motion.js'

// Illustrated steam rising from the dishes. `sources` are CSS selectors inside the parent stage;
// `boost` is a ref (0..1) the hero timeline raises as the order comes together.
export default function SteamCanvas({ sources, boost }) {
  const ref = useRef(null)
  useEffect(() => {
    if (reduced()) return
    const cv = ref.current, stage = cv.parentElement, ctx = cv.getContext('2d')
    const dpr = Math.min(1.5, window.devicePixelRatio || 1)
    let W = 0, H = 0, raf = 0, on = true, last = performance.now()
    const P = []
    const fit = () => { const r = stage.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0) }
    fit()
    const ro = new ResizeObserver(fit); ro.observe(stage)
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) { last = performance.now(); loop() } }); io.observe(stage)
    const spot = () => {
      const s = stage.querySelector(sources[(Math.random() * sources.length) | 0]); if (!s) return null
      const a = s.getBoundingClientRect(), b = stage.getBoundingClientRect()
      return { x: a.left - b.left + a.width * (0.3 + Math.random() * 0.4), y: a.top - b.top + a.height * 0.18 }
    }
    const loop = () => {
      if (!on) return
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now
      const k = boost ? boost.current : 0.3, max = 26 + k * 44
      if (P.length < max && Math.random() < 0.5 + k) { const s = spot(); if (s) P.push({ x: s.x, y: s.y, vy: 12 + Math.random() * 16 + k * 10, life: 0, ttl: 2.2 + Math.random() * 1.6, r: 8 + Math.random() * 16, ph: Math.random() * 6.28, gold: Math.random() < 0.3 }) }
      ctx.clearRect(0, 0, W, H)
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i]; p.life += dt
        if (p.life > p.ttl) { P.splice(i, 1); continue }
        p.y -= p.vy * dt; const x = p.x + Math.sin(p.ph + p.life * 2.1) * 16 * (p.life / p.ttl)
        const t = p.life / p.ttl, a = Math.sin(Math.PI * t) * (0.06 + 0.12 * (1 - t)) * (0.7 + k * 0.6), r = p.r * (1 + t * 1.6)
        const g = ctx.createRadialGradient(x, p.y, 0, x, p.y, r)
        g.addColorStop(0, p.gold ? `rgba(255,226,160,${a})` : `rgba(255,250,240,${a})`); g.addColorStop(1, 'rgba(255,250,240,0)')
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, p.y, r, 0, 6.283); ctx.fill()
      }
      raf = requestAnimationFrame(loop)
    }
    loop()
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect() }
  }, [])
  return <canvas ref={ref} className="steam" aria-hidden="true" />
}
