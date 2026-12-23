const S = '#3A2418'

export function Burger({ size = 120 }) {
  return (
    <svg width={size} height={size * 0.92} viewBox="0 0 120 110" aria-hidden="true">
      <path d="M14 52c0-38 92-38 92 0z" fill="#E8A04B" stroke={S} strokeWidth="4" />
      <circle cx="40" cy="32" r="3" fill="#FFF4E2" /><circle cx="62" cy="26" r="3" fill="#FFF4E2" /><circle cx="82" cy="34" r="3" fill="#FFF4E2" />
      <path d="M10 58c14 9 24-5 36 4s22-7 34 2 22-5 30 2" fill="#3E9B5B" stroke={S} strokeWidth="4" strokeLinejoin="round" />
      <rect x="12" y="66" width="96" height="16" rx="7" fill="#7A3B1E" stroke={S} strokeWidth="4" />
      <path d="M14 86h92c0 14-10 18-46 18s-46-4-46-18z" fill="#E8A04B" stroke={S} strokeWidth="4" />
    </svg>
  )
}

export function Pizza({ size = 120 }) {
  return (
    <svg width={size} height={size * 0.92} viewBox="0 0 120 110" aria-hidden="true">
      <path d="M18 18l88 14-46 70z" fill="#F6D23B" stroke={S} strokeWidth="4" strokeLinejoin="round" />
      <path d="M14 14c34 2 64 7 96 16" fill="none" stroke="#C8692B" strokeWidth="10" strokeLinecap="round" />
      <circle cx="50" cy="40" r="8" fill="#E8442E" stroke={S} strokeWidth="3.5" />
      <circle cx="76" cy="46" r="7" fill="#E8442E" stroke={S} strokeWidth="3.5" />
      <circle cx="60" cy="66" r="6" fill="#3E9B5B" stroke={S} strokeWidth="3.5" />
    </svg>
  )
}

export function Curry({ size = 120 }) {
  return (
    <svg width={size} height={size * 0.92} viewBox="0 0 120 110" aria-hidden="true">
      <path className="steam" d="M38 22c-6 8 6 10 0 18M60 16c-6 8 6 10 0 18M82 22c-6 8 6 10 0 18" fill="none" stroke={S} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M10 52h100c0 34-20 50-50 50S10 86 10 52z" fill="#FFF4E2" stroke={S} strokeWidth="4" />
      <path d="M16 52c16-14 72-14 88 0" fill="#E8862E" stroke={S} strokeWidth="4" />
      <path d="M34 74c12 8 40 8 52 0" fill="none" stroke="#3E9B5B" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

export function Sweet({ size = 120 }) {
  return (
    <svg width={size} height={size * 0.92} viewBox="0 0 120 110" aria-hidden="true">
      <path d="M30 56h60l-10 44H40z" fill="#FFD9C9" stroke={S} strokeWidth="4" strokeLinejoin="round" />
      <circle cx="46" cy="46" r="16" fill="#FFF4E2" stroke={S} strokeWidth="4" />
      <circle cx="74" cy="46" r="16" fill="#FFF4E2" stroke={S} strokeWidth="4" />
      <circle cx="60" cy="30" r="13" fill="#7A3B1E" stroke={S} strokeWidth="4" />
      <path d="M54 24c3-3 8-3 10 0" fill="none" stroke="#F6B93B" strokeWidth="3" strokeLinecap="round" />
      <circle cx="44" cy="62" r="3" fill="#3E9B5B" /><circle cx="70" cy="66" r="3" fill="#3E9B5B" />
    </svg>
  )
}

export function Logo({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" aria-hidden="true">
      <circle cx="22" cy="24" r="17" fill="#F6B93B" stroke={S} strokeWidth="3" />
      <path d="M14 22c2 4 14 4 16 0" fill="none" stroke={S} strokeWidth="3" strokeLinecap="round" />
      <circle cx="16" cy="17" r="2" fill={S} /><circle cx="28" cy="17" r="2" fill={S} />
      <path d="M20 7c0-3 4-3 4 0" fill="none" stroke="#3E9B5B" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

export function HeroArt() {
  return (
    <svg viewBox="0 0 520 460" className="hero-art" role="img" aria-label="A smiling burger, a pizza slice and a bowl of curry">
      <circle cx="260" cy="240" r="200" fill="#F6B93B" stroke={S} strokeWidth="4" />
      <path d="M95 150c-20-30 10-50 25-30M420 120c25-25 50 5 30 25" fill="none" stroke={S} strokeWidth="4" strokeLinecap="round" />
      <g className="float-a" transform="translate(150 120)">
        <path d="M10 90c0-70 200-70 200 0z" fill="#E8A04B" stroke={S} strokeWidth="5" />
        <circle cx="60" cy="50" r="5" fill="#FFF4E2" /><circle cx="110" cy="38" r="5" fill="#FFF4E2" /><circle cx="155" cy="55" r="5" fill="#FFF4E2" />
        <path d="M0 100c30 18 50-10 75 8s45-14 70 4 50-10 75 6" fill="#3E9B5B" stroke={S} strokeWidth="5" strokeLinejoin="round" />
        <rect x="5" y="112" width="210" height="34" rx="14" fill="#7A3B1E" stroke={S} strokeWidth="5" />
        <path d="M0 150l30 20 30-20 30 20 30-20 30 20 30-20 30 20 20-14" fill="#F6D23B" stroke={S} strokeWidth="5" strokeLinejoin="round" />
        <path d="M10 175h200c0 30-20 40-100 40S10 205 10 175z" fill="#E8A04B" stroke={S} strokeWidth="5" />
        <circle cx="80" cy="60" r="7" fill={S} /><circle cx="140" cy="60" r="7" fill={S} />
        <path d="M92 76c8 10 28 10 36 0" fill="none" stroke={S} strokeWidth="5" strokeLinecap="round" />
      </g>
      <g transform="translate(40 290) rotate(-12)">
        <path d="M0 0l150 20-70 110z" fill="#F6D23B" stroke={S} strokeWidth="5" strokeLinejoin="round" />
        <path d="M-6 -6c50 0 110 10 162 22" fill="none" stroke="#C8692B" strokeWidth="12" strokeLinecap="round" />
        <circle cx="60" cy="35" r="11" fill="#E8442E" stroke={S} strokeWidth="4" /><circle cx="95" cy="50" r="9" fill="#E8442E" stroke={S} strokeWidth="4" /><circle cx="75" cy="78" r="8" fill="#3E9B5B" stroke={S} strokeWidth="4" />
      </g>
      <g transform="translate(330 300)">
        <path d="M0 30h150c0 60-30 85-75 85S0 90 0 30z" fill="#FFF4E2" stroke={S} strokeWidth="5" />
        <path d="M8 30c20-22 114-22 134 0" fill="#E8442E" stroke={S} strokeWidth="5" />
        <path className="steam" d="M40 0c-8 10 8 14 0 24M75 -6c-8 10 8 14 0 24M110 0c-8 10 8 14 0 24" fill="none" stroke={S} strokeWidth="4" strokeLinecap="round" />
        <path d="M30 65c15 10 75 10 90 0" fill="none" stroke="#3E9B5B" strokeWidth="5" strokeLinecap="round" />
      </g>
    </svg>
  )
}

export const ART = { Burgers: Burger, Pizza: Pizza, Curries: Curry, Desserts: Sweet }
