// Belly, the burger-bun mascot from the reference header, drawn as SVG so it stays sharp at any size.
export default function BunMascot({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 132 100" aria-hidden="true">
      <defs>
        <radialGradient id="bunTop" cx="45%" cy="30%" r="75%">
          <stop offset="0" stopColor="#F2603F" /><stop offset=".6" stopColor="#E0412C" /><stop offset="1" stopColor="#C2301E" />
        </radialGradient>
        <linearGradient id="bunBot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E64A31" /><stop offset="1" stopColor="#B92B1B" /></linearGradient>
      </defs>
      {/* bottom bun */}
      <path d="M14 66 Q12 92 66 94 Q120 92 118 66 Q66 76 14 66Z" fill="url(#bunBot)" />
      {/* top bun */}
      <path d="M10 64 Q8 20 66 16 Q124 20 122 64 Q122 74 66 76 Q10 74 10 64Z" fill="url(#bunTop)" />
      <ellipse cx="50" cy="30" rx="22" ry="7" fill="#fff" opacity=".18" transform="rotate(-12 50 30)" />
      {/* sesame */}
      {[[44, 26, -20], [60, 22, 5], [76, 25, 25], [52, 36, 10], [86, 34, -15], [34, 38, 30], [68, 33, -8]].map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx="3.2" ry="1.7" fill="#FFE9C9" transform={`rotate(${r} ${x} ${y})`} />
      ))}
      {/* face */}
      <g fill="none" stroke="#3B1A10" strokeWidth="4" strokeLinecap="round">
        <path d="M36 52 Q44 43 52 52" /><path d="M80 52 Q88 43 96 52" />
        <path d="M54 58 Q66 68 78 58" />
      </g>
      <path d="M62 62 Q66 74 73 66 Q72 60 66 61Z" fill="#F7849A" />
      {/* cheeks */}
      <ellipse cx="32" cy="60" rx="6" ry="3.5" fill="#FF8A73" opacity=".7" /><ellipse cx="100" cy="60" rx="6" ry="3.5" fill="#FF8A73" opacity=".7" />
      {/* little hands */}
      <path d="M12 76 q-6 4 -2 9 q5 3 9 -3" fill="#C2301E" stroke="#3B1A10" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M120 76 q6 4 2 9 q-5 3 -9 -3" fill="#C2301E" stroke="#3B1A10" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}
