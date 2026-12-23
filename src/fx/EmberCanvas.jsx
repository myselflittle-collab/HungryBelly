import { useEffect, useRef } from 'react'
import { reduced, finePointer } from '../motion.js'

// The Night Kitchen: warm light pools, rising embers and heat wisps that part around the pointer.
export default function EmberCanvas() {
  const ref = useRef(null)
  useEffect(() => {
    if (reduced()) return
    const cv = ref.current, host = cv.parentElement, ctx = cv.getContext('2d')
    const dpr = Math.min(1.5, window.devicePixelRatio || 1)
    let W = 0, H = 0, raf = 0, on = false, t0 = performance.now(), lastF = 0
    const mobile = window.innerWidth < 760
    const N = mobile ? 24 : 50, cols = ['#FFAF48', '#F8D78A', '#EA7040']
    const mouse = { x: -999, y: -999 }
    const E = []
    const spawn = (anywhere) => ({ x: Math.random() * W, y: anywhere ? H * 0.45 + Math.random() * H * 0.55 : H + 10, vy: 12 + Math.random() * 12, vx: (Math.random() - 0.5) * 6, life: 0, ttl: 4 + Math.random() * 4, r: 1 + Math.random() * 2, c: cols[(Math.random() * 3) | 0], ph: Math.random() * 6.28, dx: 0, dy: 0 })
    const fit = () => { const r = host.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); if (!E.length) for (let i = 0; i < N; i++) E.push(spawn(true)) }
    fit()
    const ro = new ResizeObserver(fit); ro.observe(host)
    const io = new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) raf = requestAnimationFrame(loop) }); io.observe(host)
    const mm = (e) => { const r = host.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top }
    if (finePointer()) host.addEventListener('pointermove', mm)
    host.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999 })
    const lights = [[0.42, 0.82, 0, 420, '236,142,44', 0.16], [0.9, 0.84, 2, 180, '255,170,72', 0.09], [0.12, 0.95, 4, 260, '255,170,72', 0.06]]
    let prev = performance.now()
    const loop = (now) => {
      if (!on) return
      raf = requestAnimationFrame(loop)
      if (now - lastF < 33) return            // ~30 fps is plenty for ambience
      lastF = now
      const dt = Math.min(0.06, (now - prev) / 1000); prev = now
      const s = (now - t0) / 1000
      ctx.clearRect(0, 0, W, H)
      for (const [lx, ly, ph, R, rgb, a] of lights) {
        const x = lx * W + Math.sin(s / 12 + ph) * 24, y = ly * H + Math.cos(s / 10 + ph) * 18
        const g = ctx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`)
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
      }
      ctx.lineWidth = 2
      for (let i = 0; i < 7; i++) {           // heat wisps
        const bx = (i + 0.5) / 7 * W, ph = s * 0.35 + i
        ctx.strokeStyle = 'rgba(255,214,150,.05)'; ctx.beginPath()
        for (let y = H; y > H * 0.35; y -= 18) { const x = bx + Math.sin(y / 70 + ph) * 26; y === H ? ctx.moveTo(x, y) : ctx.lineTo(x, y) }
        ctx.stroke()
      }
      for (const p of E) {
        p.life += dt
        if (p.life > p.ttl || p.y < -10) Object.assign(p, spawn(false))
        p.y -= p.vy * dt; p.x += (p.vx + Math.sin(p.ph + s) * 4) * dt
        const ddx = p.x - mouse.x, ddy = p.y - mouse.y, d = Math.hypot(ddx, ddy)
        if (d < 100 && d > 0) { const f = (1 - d / 100) * 14; p.dx += (ddx / d * f - p.dx) * 0.2; p.dy += (ddy / d * f - p.dy) * 0.2 } else { p.dx *= 0.94; p.dy *= 0.94 }
        const a = Math.sin(Math.PI * Math.min(1, p.life / p.ttl)) * 0.4
        ctx.globalAlpha = Math.max(0.1, a); ctx.fillStyle = p.c
        ctx.beginPath(); ctx.arc(p.x + p.dx, p.y + p.dy, p.r, 0, 6.283); ctx.fill()
      }
      ctx.globalAlpha = 1
    }
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); host.removeEventListener('pointermove', mm) }
  }, [])
  return <canvas ref={ref} className="embers" aria-hidden="true" />
}
