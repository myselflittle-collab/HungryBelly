import { useEffect, useRef } from 'react'

// Live ketchup along the bottom edge of the header: a glossy band that ripples,
// drips that slowly stretch, let go of a drop, snap back and stretch again.
const H = 170, BAND = 15
const nextMax = () => (Math.random() < 0.22 ? 70 + Math.random() * 45 : 14 + Math.random() * 46)

export default function Ketchup() {
  const svg = useRef(null), band = useRef(null), drips = useRef(null), shine = useRef(null), drops = useRef(null)
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let W = window.innerWidth, raf, last = performance.now(), t = 0
    let D = [], P = []
    const seed = () => {
      D = []; let x = 30 + Math.random() * 40
      while (x < W - 20) {
        const w = 7 + Math.random() * 10
        D.push({ x, w, L: Math.random() * 30, Lmax: nextMax(), v: 14 + Math.random() * 18, snap: 0, ph: Math.random() * 6.28 })
        x += 60 + Math.random() * 130
      }
    }
    const bandY = (x) => BAND + 3 * Math.sin(x * 0.019 + t * 1.6) + 2 * Math.sin(x * 0.047 - t * 1.1) + 1.2 * Math.sin(x * 0.11 + t * 2.3)
    const resize = () => { W = window.innerWidth; svg.current.setAttribute('viewBox', `0 0 ${W} ${H}`); seed() }
    resize(); window.addEventListener('resize', resize)
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt
      // band
      let d = `M0 -2 L${W} -2 L${W} ${bandY(W).toFixed(1)}`
      for (let x = W; x >= 0; x -= 10) d += ` L${x} ${bandY(x).toFixed(1)}`
      band.current.setAttribute('d', d + ' Z')
      let s = ''
      for (let x = 0; x <= W; x += 10) s += (x ? ' L' : 'M') + `${x} ${(bandY(x) * 0.32 + 2).toFixed(1)}`
      shine.current.setAttribute('d', s)
      // drips
      let dd = '', hl = ''
      for (const k of D) {
        if (k.snap > 0) { k.snap -= dt; k.L += (k.Lmax * 0.35 - k.L) * Math.min(1, dt * 14) }
        else {
          k.L += k.v * dt * (1 - 0.55 * (k.L / k.Lmax))
          if (k.L >= k.Lmax) {
            const r = k.w * 0.62
            P.push({ x: k.x, y: bandY(k.x) + k.L + r * 0.4, r, vy: 60, a: 1 })
            k.snap = 0.28; k.Lmax = nextMax(); k.v = 14 + Math.random() * 18
          }
        }
        const yb = bandY(k.x) - 3, L = Math.max(4, k.L), stretch = Math.min(1, L / 50)
        const wob = 1 + 0.06 * Math.sin(t * 5 + k.ph)
        const r = k.w * (0.98 - 0.06 * stretch) * wob, n = Math.min(r * 0.9, k.w * (0.64 - 0.26 * stretch)), yc = yb + Math.max(3, L - r)
        dd += `M${k.x - k.w - 12} ${yb} C${k.x - k.w * 0.5} ${yb} ${k.x - n} ${yb + 7} ${k.x - n} ${yc} A${r} ${r} 0 1 0 ${k.x + n} ${yc} C${k.x + n} ${yb + 7} ${k.x + k.w * 0.5} ${yb} ${k.x + k.w + 12} ${yb} Z `
        const cy = yc + Math.sqrt(Math.max(0, r * r - n * n))
        hl += `M${k.x - r * 0.45} ${cy - r * 0.15} q${r * 0.1} ${-r * 0.45} ${r * 0.45} ${-r * 0.55} `
      }
      drips.current.setAttribute('d', dd)
      drips.current.nextSibling.setAttribute('d', hl)
      // falling drops
      let pd = ''
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i]; p.vy += 900 * dt; p.y += p.vy * dt
        if (p.y > H + 10) { P.splice(i, 1); continue }
        const sy = 1 + Math.min(0.5, p.vy / 1400)
        pd += `M${p.x - p.r} ${p.y} a${p.r} ${p.r * sy} 0 1 0 ${p.r * 2} 0 a${p.r} ${p.r * sy} 0 1 0 ${-p.r * 2} 0 `
      }
      drops.current.setAttribute('d', pd)
      if (!still) raf = requestAnimationFrame(frame)
    }
    if (still) { for (let i = 0; i < 60; i++) frame(last + 16 * i) } else raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [])
  return (
    <svg ref={svg} className="ketchup" height={H} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="sauce" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={H}>
          <stop offset="0" stopColor="#E8382A" /><stop offset=".25" stopColor="#D02818" /><stop offset=".7" stopColor="#B41A10" /><stop offset="1" stopColor="#9E140C" />
        </linearGradient>
      </defs>
      <g className="sauce">
        <path ref={band} fill="url(#sauce)" />
        <path ref={drips} fill="url(#sauce)" />
        <path fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="2.2" strokeLinecap="round" />
        <path ref={drops} fill="url(#sauce)" />
      </g>
      <path ref={shine} fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="2" strokeLinecap="round" strokeDasharray="38 22 6 22" />
    </svg>
  )
}
