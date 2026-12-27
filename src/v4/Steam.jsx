import { useEffect, useRef } from 'react'

// Hot vapour rising off the logo: soft smoke puffs plus curling steam strokes, always moving.
// sources: [{x, y, w, rate, strength}] in canvas pixels.
export default function Steam({ width, height, sources, className = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext('2d')
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    cv.width = width * dpr; cv.height = height * dpr; ctx.scale(dpr, dpr)
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const puffs = [], curls = []
    let last = performance.now(), raf, acc = sources.map(() => 0), curlAcc = 0
    const spawnPuff = (s) => puffs.push({ x: s.x + (Math.random() - 0.5) * s.w, y: s.y, r: 4 + Math.random() * 4, vy: -(18 + Math.random() * 16),
      ph: Math.random() * 6.28, amp: 6 + Math.random() * 10, age: 0, life: 2.2 + Math.random() * 1.4, a: (0.2 + Math.random() * 0.12) * s.strength })
    const spawnCurl = () => { const s = sources[0]; curls.push({ x: s.x + (Math.random() - 0.5) * s.w * 0.8, y: s.y + 2, age: 0, life: 1.9 + Math.random() * 0.8, ph: Math.random() * 6.28, len: 22 + Math.random() * 14 }) }
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      sources.forEach((s, i) => { if (!s.rate) return; acc[i] += dt * s.rate; while (acc[i] > 1) { acc[i]--; spawnPuff(s) } })
      curlAcc += dt * 3.2; while (curlAcc > 1) { curlAcc--; spawnCurl() }
      ctx.clearRect(0, 0, width, height)
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i]; p.age += dt
        if (p.age > p.life) { puffs.splice(i, 1); continue }
        const k = p.age / p.life
        p.y += p.vy * dt; p.vy *= 0.995
        const x = p.x + Math.sin(p.ph + p.age * 2.1) * p.amp * k, r = p.r + k * 24
        const a = p.a * Math.sin(Math.PI * Math.min(1, k * 1.15))
        const g = ctx.createRadialGradient(x, p.y, 0, x, p.y, r)
        g.addColorStop(0, `rgba(160,128,106,${a * 0.85})`); g.addColorStop(0.55, `rgba(178,148,126,${a * 0.4})`); g.addColorStop(1, 'rgba(180,150,130,0)')
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, p.y, r, 0, Math.PI * 2); ctx.fill()
      }
      ctx.lineCap = 'round'; ctx.lineWidth = 3
      for (let i = curls.length - 1; i >= 0; i--) {
        const c = curls[i]; c.age += dt
        if (c.age > c.life) { curls.splice(i, 1); continue }
        const k = c.age / c.life, base = c.y - k * 40, a = 0.5 * Math.sin(Math.PI * k)
        ctx.strokeStyle = `rgba(120,86,64,${a})`; ctx.beginPath()
        for (let j = 0; j <= 14; j++) {
          const t = j / 14, yy = base - t * c.len * (0.6 + k * 0.5), xx = c.x + Math.sin(c.ph + t * 5.2 + c.age * 4) * (3 + t * 5)
          j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy)
        }
        ctx.stroke()
      }
      if (!still) raf = requestAnimationFrame(frame)
    }
    if (still) { for (let i = 0; i < 90; i++) frame(last + 16 * i) } else raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [width, height, sources])
  return <canvas ref={ref} className={className} style={{ width, height }} aria-hidden="true" />
}
