// A realistic, hand-painted (Ghibli-like) burger seen from ABOVE, built as stacked layers so it can tilt like a boat.
// paintLayers() paints each layer once; drawBurger() stacks them every frame with the current tilt.
const rnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647

function canvas(S = 512) { const c = document.createElement('canvas'); c.width = c.height = S; return c }
function painterly(g, clipPath, cols, n, len, w, alpha, r) {
  g.save(); g.clip(clipPath)
  for (let i = 0; i < n; i++) { const x = r() * 512, y = r() * 512, a = r() * 6.28; g.strokeStyle = cols[(r() * cols.length) | 0]; g.globalAlpha = alpha * (0.35 + r() * 0.65); g.lineWidth = w * (0.5 + r()); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * len * 0.5 + (r() - 0.5) * 5, y + Math.sin(a) * len * 0.5, x + Math.cos(a) * len, y + Math.sin(a) * len); g.stroke() }
  g.restore(); g.globalAlpha = 1
}
function dabs(g, clipPath, cols, n, rad, alpha, r) { g.save(); g.clip(clipPath); for (let i = 0; i < n; i++) { g.fillStyle = cols[(r() * cols.length) | 0]; g.globalAlpha = alpha * (0.3 + r() * 0.7); g.beginPath(); g.ellipse(r() * 512, r() * 512, rad * (0.4 + r()), rad * (0.3 + r() * 0.6), r() * 3, 0, 6.28); g.fill() } g.restore(); g.globalAlpha = 1 }
const blob = (cx, cy, R, wob, n, r, ph = 0) => { const p = new Path2D(); for (let i = 0; i <= n; i++) { const a = (i / n) * 6.283, rr = R * (1 + wob * (Math.sin(a * 3 + ph) * 0.5 + Math.sin(a * 7 + ph * 2) * 0.3 + (r() - 0.5) * 0.4)); const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr; i ? p.lineTo(x, y) : p.moveTo(x, y) } p.closePath(); return p }
function side(src, col) { const c = canvas(src.width), g = c.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return c }

export function paintLayers() {
  const r = rnd(9), L = {}
  // bottom bun (mostly hidden, seen when tilted)
  { const c = canvas(), g = c.getContext('2d'), p = blob(256, 256, 196, 0.01, 80, r); const gr = g.createRadialGradient(256, 256, 60, 256, 256, 200); gr.addColorStop(0, '#E9A35A'); gr.addColorStop(1, '#B8682C'); g.fillStyle = gr; g.fill(p); painterly(g, p, ['#F2BE7C', '#C9783A'], 300, 20, 3, 0.35, r); L.bottom = c; L.bottomS = side(c, '#9C5320') }
  // patty: slightly wider than the bun, irregular charred edge
  { const c = canvas(), g = c.getContext('2d'), p = blob(256, 256, 214, 0.035, 120, r, 1.3); const gr = g.createRadialGradient(256, 256, 40, 256, 256, 216); gr.addColorStop(0, '#6E381E'); gr.addColorStop(0.8, '#55290F'); gr.addColorStop(1, '#2E1206'); g.fillStyle = gr; g.fill(p)
    dabs(g, p, ['#8A4A28', '#3A1808', '#A0603A', '#5E2E14'], 1400, 5, 0.6, r); painterly(g, p, ['#C88050', '#2A0F04'], 300, 8, 2, 0.5, r)
    g.save(); g.clip(p); g.fillStyle = 'rgba(255,225,190,.5)'; for (let i = 0; i < 60; i++) { const a = r() * 6.28, rr = 150 + r() * 60; g.beginPath(); g.ellipse(256 + Math.cos(a) * rr, 256 + Math.sin(a) * rr, 2 + r() * 4, 1 + r() * 1.5, a, 0, 6.28); g.fill() } g.restore()
    L.patty = c; L.pattyS = side(c, '#3B1A0B') }
  // cheese: a square slab, corners melting over the edge
  { const c = canvas(), g = c.getContext('2d'); g.translate(256, 256); g.rotate(0.32); const s = 190, p = new Path2D()
    p.moveTo(-s, -s + 30); p.quadraticCurveTo(-s - 26, -s - 26, -s + 30, -s); p.lineTo(s - 30, -s); p.quadraticCurveTo(s + 30, -s - 20, s, -s + 30); p.lineTo(s, s - 30); p.quadraticCurveTo(s + 22, s + 34, s - 30, s); p.lineTo(-s + 30, s); p.quadraticCurveTo(-s - 30, s + 18, -s, s - 30); p.closePath()
    const gr = g.createLinearGradient(-s, -s, s, s); gr.addColorStop(0, '#FFE27C'); gr.addColorStop(1, '#F2A92C'); g.fillStyle = gr; g.fill(p)
    g.setTransform(1, 0, 0, 1, 0, 0); g.translate(256, 256); g.rotate(0.32); g.translate(-256, -256)
    painterly(g, new Path2D(), [], 0, 0, 0, 0, r); g.setTransform(1, 0, 0, 1, 0, 0)
    g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(r() * 512, r() * 512, 10 + r() * 30, 3 + r() * 6, r() * 3, 0, 6.28); g.fill() } g.restore()
    L.cheese = c; L.cheeseS = side(c, '#D48A18') }
  // tomato slices (peek out between lettuce and cheese)
  { const c = canvas(), g = c.getContext('2d')
    for (const [cx, cy] of [[178, 230], [330, 290], [250, 150]]) { const p = new Path2D(); p.ellipse(cx, cy, 128, 124, 0, 0, 6.28); g.fillStyle = '#D9301E'; g.fill(p); g.save(); g.clip(p); g.fillStyle = '#F5664A'; g.beginPath(); g.ellipse(cx, cy, 108, 104, 0, 0, 6.28); g.fill(); g.fillStyle = '#FF9A7A'; for (let k = 0; k < 6; k++) { const a = k * 1.047 + 0.3; g.beginPath(); g.ellipse(cx + Math.cos(a) * 56, cy + Math.sin(a) * 56, 26, 16, a, 0, 6.28); g.fill() } g.restore() }
    L.tomato = c; L.tomatoS = side(c, '#9E1C10') }
  // lettuce: frilly leaves fanning out past the bun
  { const c = canvas(), g = c.getContext('2d'), p = new Path2D()
    for (let i = 0; i < 34; i++) { const a = r() * 6.283, rr = 172 + r() * 40; if (Math.sin(a * 2 + 1) < -0.55 && r() < 0.7) continue; p.ellipse(256 + Math.cos(a) * rr, 256 + Math.sin(a) * rr, 30 + r() * 36, 16 + r() * 18, a + 1.57 + (r() - 0.5) * 1.2, 0, 6.28) }
    p.ellipse(256, 256, 190, 190, 0, 0, 6.28)
    const gr = g.createRadialGradient(256, 256, 150, 256, 256, 250); gr.addColorStop(0, '#4E8A22'); gr.addColorStop(0.55, '#79B53A'); gr.addColorStop(0.85, '#A8D65E'); gr.addColorStop(1, '#D5EE96'); g.fillStyle = gr; g.fill(p)
    painterly(g, p, ['#E2F8A0', '#4C8C22', '#A6DA58'], 500, 16, 2, 0.5, r)
    g.save(); g.clip(p); g.strokeStyle = 'rgba(235,255,190,.55)'; g.lineWidth = 1.6; for (let i = 0; i < 40; i++) { const a = r() * 6.283; g.beginPath(); g.moveTo(256 + Math.cos(a) * 176, 256 + Math.sin(a) * 176); g.quadraticCurveTo(256 + Math.cos(a + 0.05) * 205, 256 + Math.sin(a + 0.05) * 205, 256 + Math.cos(a) * 240, 256 + Math.sin(a) * 240); g.stroke() }
    g.globalCompositeOperation = 'source-atop'; const sh = g.createRadialGradient(256, 256, 186, 256, 256, 206); sh.addColorStop(0, 'rgba(30,60,10,.55)'); sh.addColorStop(1, 'rgba(30,60,10,0)'); g.fillStyle = sh; g.fillRect(0, 0, 512, 512); g.restore()
    L.lettuce = c; L.lettuceS = side(c, '#3E7A1A') }
  // top bun: toasted glossy dome from above, sesame, soft painted light from the top-left
  { const c = canvas(), g = c.getContext('2d'), p = blob(256, 256, 194, 0.012, 90, r, 0.4)
    const gr = g.createRadialGradient(214, 206, 10, 256, 256, 200); gr.addColorStop(0, '#FCE0A8'); gr.addColorStop(0.35, '#F1AE5C'); gr.addColorStop(0.75, '#D98136'); gr.addColorStop(1, '#A85820'); g.fillStyle = gr; g.fill(p)
    dabs(g, p, ['#F8C985', '#E08F3E', '#C06A2A', '#FBD9A0'], 520, 10, 0.25, r)
    painterly(g, p, ['#FFE8BC', '#E59A49', '#BE6727'], 900, 22, 2.8, 0.28, r)
    g.save(); g.clip(p)
    let hg = g.createRadialGradient(196, 186, 0, 196, 186, 120); hg.addColorStop(0, 'rgba(255,250,235,.75)'); hg.addColorStop(1, 'rgba(255,250,235,0)'); g.fillStyle = hg; g.fillRect(0, 0, 512, 512)
    g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(186, 170, 46, 16, -0.6, 0, 6.28); g.fill()
    hg = g.createRadialGradient(256, 256, 150, 256, 256, 200); hg.addColorStop(0, 'rgba(90,35,10,0)'); hg.addColorStop(1, 'rgba(90,35,10,.45)'); g.fillStyle = hg; g.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 95; i++) { const a = r() * 6.283, rr = Math.sqrt(r()) * 168, x = 256 + Math.cos(a) * rr, y = 256 + Math.sin(a) * rr
      g.save(); g.translate(x, y); g.rotate(r() * 3.14); g.fillStyle = 'rgba(110,50,15,.35)'; g.beginPath(); g.ellipse(1.2, 1.8, 7, 3.2, 0, 0, 6.28); g.fill(); g.fillStyle = '#FFF2D4'; g.beginPath(); g.ellipse(0, 0, 7, 3.3, 0, 0, 6.28); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-1.5, -0.8, 2.6, 1, 0, 0, 6.28); g.fill(); g.restore() }
    g.restore(); g.strokeStyle = 'rgba(100,44,12,.5)'; g.lineWidth = 3; g.stroke(p)
    L.bun = c; L.bunS = side(c, '#B36428'); L.bunS2 = side(c, '#D88A45') }
  return L
}

// layer heights (in 512-space pixels) for the stack, bottom to top
const STACK = [['bottom', 0, 22], ['patty', 22, 44], ['cheese', 44, 47], ['tomato', 47, 54], ['lettuce', 54, 60], ['bun', 60, 104]]

// tilt: {x, y} = direction the burger leans (unit-ish), m = amount 0..1. Draws into ctx sized S×S.
export function drawBurger(ctx, L, tilt, S) {
  const k = S / 512, m = Math.min(1, tilt.m), dx = tilt.x * m * 0.85, dy = tilt.y * m * 0.85
  ctx.clearRect(0, 0, S, S)
  ctx.save()
  // foreshortening along the lean direction
  const ang = Math.atan2(tilt.y, tilt.x)
  ctx.translate(S / 2, S / 2); ctx.rotate(ang); ctx.scale(1 - m * 0.18, 1); ctx.rotate(-ang); ctx.translate(-S / 2, -S / 2)
  const drawAt = (img, h, scale = 1) => { const o = h * k, w = S * scale; ctx.drawImage(img, (S - w) / 2 + dx * o, (S - w) / 2 + dy * o, w, w) }
  const bunScale = 0.9
  for (const [name, h0, h1] of STACK) {
    const isBun = name === 'bun', sc = isBun ? bunScale : 0.9
    if (m > 0.02) { const step = isBun ? 4 : 3; for (let h = h0; h < h1; h += step) drawAt(isBun && h > h0 + 18 ? L.bunS2 : L[name + 'S'], h, sc * (isBun ? 1 - ((h - h0) / (h1 - h0)) ** 2 * 0.06 : 1)) }
    drawAt(L[name], h1, sc * (isBun ? 0.94 : 1))
  }
  ctx.restore()
  return { bunX: 0.5 + (dx * 104 * k) / S, bunY: 0.5 + (dy * 104 * k) / S, bunR: 0.9 * 0.94 * 194 / 512 }
}
