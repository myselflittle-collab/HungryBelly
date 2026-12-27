import KetchupHeader from './KetchupHeader.jsx'

// Icons are drawn in mayonnaise by the fluid layer; the DOM copies stay for layout, clicks and screen readers.
const BoxIcon = () => (
  <svg data-mayo-icon className="nicon" viewBox="0 0 44 40" aria-hidden="true" fill="none">
    <path d="M30 6 l3 -5 M35 10 l5 -3" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    <path d="M7 16 h30 l-3 20 h-24z" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
    <path d="M6 16 l4 -7 h24 l4 7z" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
    <path d="M16 9 q6 -6 12 0" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
  </svg>
)
const StarIcon = () => (
  <svg data-mayo-icon className="nicon" viewBox="0 0 48 40" aria-hidden="true" fill="none">
    <path d="M24 6 l4.6 9.6 10.4 1.4 -7.6 7.2 1.9 10.3 -9.3 -5 -9.3 5 1.9 -10.3 -7.6 -7.2 10.4 -1.4z" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
    <path d="M4 22 h4 M40 26 h5 M41 18 l4 -2 M26 1 v3 M10 33 l-3 3" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
)

const SMOKE = [['[data-word]', 42, 1.5], ['.hb-burger', 12, 0.9]]

export default function Header() {
  return (
    <KetchupHeader smokeFrom={SMOKE}>
      <div className="hb-bar">
        <a href="#top" className="hb-logo" aria-label="HungryBelly home">
          <img className="hb-burger" src="/art/v4/burger.webp" alt="" width="104" height="104" />
          <span className="hb-word" data-word><span data-mayo>Hungry</span> <span data-mayo data-mustard>Belly</span></span>
        </a>
        <nav className="hb-nav" aria-label="Main">
          <a href="#menu"><span data-mayo>Menu</span></a>
          <a href="#box"><BoxIcon /><span data-mayo>Build Box</span></a>
          <a href="#special"><StarIcon /><span data-mayo>Today’s Special</span></a>
          <a href="#deals"><span data-mayo>Deals</span></a>
        </nav>
        <a href="#book" className="hb-book" data-pill><span data-pilltext>Book Dine</span></a>
      </div>
    </KetchupHeader>
  )
}
