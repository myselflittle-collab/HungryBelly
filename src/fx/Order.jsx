// The order ticket and service bell that drive the "Order up!" hero.
export const ORDER = [['smash', '1 × Classic Smash Burger'], ['pizza', '1 × Margherita Pizza'], ['fries', '1 × Masala Fries'], ['curry', '1 × Butter Chicken']]

export function Ticket() {
  return (
    <div className="order" aria-hidden="true">
      <span className="clip" />
      <p className="o-head"><b>ORDER #042</b><span>Table 7</span></p>
      <ul>{ORDER.map(([k, t]) => <li key={k} className={'ol ol-' + k}><i className="ochk" />{t}</li>)}</ul>
      <p className="o-foot"><span>Kitchen</span><span className="o-time">00:12</span></p>
      <span className="served">SERVED</span>
    </div>
  )
}

export function Bell() {
  return (
    <div className="bellwrap" aria-hidden="true">
      <span className="ring r1" /><span className="ring r2" />
      <svg className="bell" viewBox="0 0 120 90">
        <g className="striker"><rect x="56" y="4" width="8" height="14" rx="3" fill="#3A2418" /><ellipse cx="60" cy="6" rx="12" ry="5" fill="#F6B93B" stroke="#3A2418" strokeWidth="2.5" /></g>
        <path d="M18 70 A42 42 0 0 1 102 70 Z" fill="#F6B93B" stroke="#3A2418" strokeWidth="3" />
        <path d="M34 50 A30 30 0 0 1 56 32" fill="none" stroke="#FFF4E2" strokeWidth="5" strokeLinecap="round" opacity=".8" />
        <rect x="8" y="70" width="104" height="12" rx="6" fill="#E8442E" stroke="#3A2418" strokeWidth="3" />
      </svg>
    </div>
  )
}
