// Small hand-made SVG pieces that sit around the ChatGPT-drawn illustrations.
const B = '#3A2418'

export const CartIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 7h12l-1 13H7z" /><path d="M9 7V6a3 3 0 0 1 6 0v1" />
  </svg>
)

export const Flame = () => (
  <svg width="18" height="20" viewBox="0 0 18 22" aria-hidden="true"><path d="M9 1c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z" fill="#E8442E" stroke={B} strokeWidth="1.6" strokeLinejoin="round" /></svg>
)

export const Star = ({ filled }) => (
  <svg className={filled ? 'star filled' : 'star'} width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    {filled
      ? <path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="#F6B93B" stroke={B} strokeWidth="1.6" strokeLinejoin="round" />
      : <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="currentColor" />}
  </svg>
)

export const Leaf = ({ className }) => (
  <svg className={className} width="46" height="30" viewBox="0 0 46 30" aria-hidden="true">
    <path d="M3 25C10 6 30 2 43 4 38 18 22 30 3 25z" fill="#3E9B5B" stroke={B} strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M7 23C18 16 28 11 38 7" fill="none" stroke="#24613F" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

export const Spark = ({ className }) => (
  <svg className={className} width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
    <path d="M15 1l3 11 11 3-11 3-3 11-3-11-11-3 11-3z" fill="#F6B93B" stroke={B} strokeWidth="2" strokeLinejoin="round" />
  </svg>
)

export const Burst = ({ className }) => {
  const rays = 20
  const pts = []
  for (let i = 0; i < rays * 2; i++) {
    const r = i % 2 ? 300 : 236 + (i % 4 === 0 ? 14 : 0)
    const a = (i / (rays * 2)) * Math.PI * 2
    pts.push(`${(310 + Math.cos(a) * r).toFixed(1)},${(310 + Math.sin(a) * r).toFixed(1)}`)
  }
  return (
    <svg className={className} viewBox="0 0 620 620" aria-hidden="true">
      <polygon points={pts.join(' ')} fill="#F6B93B" stroke={B} strokeWidth="4" strokeLinejoin="round" />
      <circle cx="310" cy="310" r="200" fill="#F9C95A" />
      <circle cx="310" cy="310" r="200" fill="none" stroke={B} strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" />
    </svg>
  )
}

export const GoodMoodSticker = ({ className }) => (
  <svg className={className} viewBox="0 0 160 160" aria-label="100% good mood sticker" role="img">
    <defs><path id="gm-arc" d="M80 80 m-54 0 a54 54 0 1 1 108 0 a54 54 0 1 1 -108 0" /></defs>
    <circle cx="80" cy="80" r="74" fill="#E8442E" stroke={B} strokeWidth="4" />
    <circle cx="80" cy="80" r="64" fill="none" stroke="#FFF4E2" strokeWidth="2" strokeDasharray="3 6" />
    <text fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="17" fill="#FFF4E2" letterSpacing="2.5">
      <textPath href="#gm-arc">100% GOOD MOOD · 100% GOOD MOOD ·</textPath>
    </text>
    <text x="80" y="92" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="34" fill="#F6B93B" stroke={B} strokeWidth="1.5">100%</text>
  </svg>
)

export const VegMark = ({ veg }) => (
  <span className={'vegmark ' + (veg ? 'veg' : 'nonveg')} role="img" aria-label={veg ? 'Vegetarian' : 'Non-vegetarian'}>
    <span />
  </span>
)
