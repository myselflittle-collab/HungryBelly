import { useMemo, useState } from 'react'
import { ART, HeroArt, Logo } from './Food.jsx'

const DISHES = [
  { id: 1, cat: 'Burgers', name: 'Smash Belly Burger', desc: 'Double patty, cheddar, pickles and our secret belly sauce.', price: 249, tint: '#F6B93B' },
  { id: 2, cat: 'Burgers', name: 'Crispy Paneer Burger', desc: 'Golden paneer, mint mayo and crunchy onions.', price: 219, tint: '#FFE7A8' },
  { id: 3, cat: 'Pizza', name: 'Wood-fired Margherita', desc: 'San Marzano tomato, fresh mozzarella, basil leaves.', price: 329, tint: '#FFD9C9' },
  { id: 4, cat: 'Pizza', name: 'Tandoori Veggie Pizza', desc: 'Smoky tikka veggies, capsicum and onion on a thin crust.', price: 359, tint: '#FFE7A8' },
  { id: 5, cat: 'Curries', name: 'Butter Chicken Bowl', desc: 'Slow-cooked makhani gravy with jeera rice and naan bites.', price: 299, tint: '#FFE7A8' },
  { id: 6, cat: 'Curries', name: 'Dal Makhani Bowl', desc: 'Black lentils simmered overnight, with butter and rice.', price: 229, tint: '#D8EFD9' },
  { id: 7, cat: 'Desserts', name: 'Gulab Jamun Sundae', desc: 'Warm jamun, vanilla ice cream and pistachio crumble.', price: 149, tint: '#D8EFD9' },
  { id: 8, cat: 'Desserts', name: 'Chocolate Lava Pot', desc: 'Molten centre, cocoa crumble and a scoop of cream.', price: 179, tint: '#FFD9C9' },
]
const CATS = ['All', 'Burgers', 'Pizza', 'Curries', 'Desserts']
const STEPS = [
  { n: 1, title: 'Pick your cravings', text: 'Browse the menu by mood: burgers, pizza, curries or something sweet.', bg: '#F6B93B' },
  { n: 2, title: 'We cook it fresh', text: 'Every order is made the moment you place it. No warming trays, ever.', bg: '#FFD9C9' },
  { n: 3, title: 'Delivered warm', text: 'Track your rider live and get your food hot at your door.', bg: '#D8EFD9' },
]
const rupee = (n) => '₹' + n.toLocaleString('en-IN')

export default function App() {
  const [cat, setCat] = useState('All')
  const [cart, setCart] = useState({})
  const [open, setOpen] = useState(false)
  const [booked, setBooked] = useState(false)

  const shown = cat === 'All' ? DISHES : DISHES.filter((d) => d.cat === cat)
  const lines = useMemo(() => DISHES.filter((d) => cart[d.id]).map((d) => ({ ...d, qty: cart[d.id] })), [cart])
  const count = lines.reduce((a, l) => a + l.qty, 0)
  const total = lines.reduce((a, l) => a + l.qty * l.price, 0)
  const change = (id, by) => setCart((c) => {
    const q = (c[id] || 0) + by
    const next = { ...c }
    if (q <= 0) delete next[id]; else next[id] = q
    return next
  })

  return (
    <div className="page">
      <header className="top">
        <div className="wrap top-in">
          <a href="#" className="brand"><Logo /><span>Hungry<b>Belly</b></span></a>
          <nav className="nav">
            <a href="#menu">Menu</a><a href="#how">How it works</a><a href="#book">Book a table</a><a href="#about">About</a>
          </nav>
          <button className="cart-btn" onClick={() => setOpen(true)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M3 4h2l2.5 11h11L21 7H7" /><circle cx="9.5" cy="19.5" r="1.5" /><circle cx="17.5" cy="19.5" r="1.5" /></svg>
            Cart · {count}
          </button>
        </div>
      </header>

      <section className="wrap hero">
        <div className="hero-copy">
          <div className="tag">Hot, fresh and on its way</div>
          <h1>Food that makes your <span>belly happy.</span></h1>
          <p>Home-style curries, smashing burgers and wood-fired pizzas, cooked to order and delivered warm. Order in a few taps or book a table for tonight.</p>
          <div className="row">
            <a href="#menu" className="btn btn-red">Order now</a>
            <a href="#book" className="btn btn-cream">Book a table</a>
          </div>
        </div>
        <div className="hero-pic"><HeroArt /></div>
      </section>

      <section id="menu" className="menu">
        <div className="wrap">
          <div className="menu-head">
            <h2>Today's favourites</h2>
            <div className="chips">
              {CATS.map((c) => (
                <button key={c} className={'chip' + (c === cat ? ' on' : '')} onClick={() => setCat(c)}>{c}</button>
              ))}
            </div>
          </div>
          <div className="grid4">
            {shown.map((d) => {
              const Art = ART[d.cat]
              return (
                <article key={d.id} className="dish">
                  <div className="dish-pic" style={{ background: d.tint }}><Art /></div>
                  <h3>{d.name}</h3>
                  <p>{d.desc}</p>
                  <div className="dish-foot">
                    <span className="price">{rupee(d.price)}</span>
                    {cart[d.id] ? (
                      <div className="qty">
                        <button onClick={() => change(d.id, -1)} aria-label={'Remove one ' + d.name}>−</button>
                        <span>{cart[d.id]}</span>
                        <button onClick={() => change(d.id, 1)} aria-label={'Add one ' + d.name}>+</button>
                      </div>
                    ) : (
                      <button className="add" onClick={() => change(d.id, 1)}>Add +</button>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section id="how" className="wrap how">
        <h2>Hungry to happy in three steps</h2>
        <div className="grid3">
          {STEPS.map((s) => (
            <div key={s.n} className="step">
              <div className="step-n" style={{ background: s.bg }}>{s.n}</div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="book" className="wrap book-wrap">
        <div className="book">
          <div className="book-copy">
            <h2>Eating in tonight?</h2>
            <p>{booked ? 'Your table is saved. See you soon! (demo)' : "Book a table in seconds. We'll keep the chai warm and your favourite corner ready."}</p>
          </div>
          <form className="book-form" onSubmit={(e) => { e.preventDefault(); setBooked(true) }}>
            <label>Date<input type="date" defaultValue="2026-12-26" /></label>
            <label>Time<input type="time" defaultValue="20:00" /></label>
            <label>Guests
              <select defaultValue="4">{[1, 2, 3, 4, 5, 6, 8].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'person' : 'people'}</option>)}</select>
            </label>
            <button type="submit">{booked ? 'Booked ✓' : 'Reserve my table'}</button>
          </form>
        </div>
      </section>

      <footer id="about" className="foot">
        <div className="wrap foot-in">
          <span className="foot-brand">Hungry<b>Belly</b></span>
          <span>Open daily · 11 AM to 11 PM · [YOUR ADDRESS]</span>
          <span className="small">A concept by Purnananda Mishra · fictional restaurant</span>
        </div>
      </footer>

      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <aside className={'drawer' + (open ? ' open' : '')} aria-hidden={!open}>
        <div className="drawer-head">
          <h2>Your cart</h2>
          <button className="x" onClick={() => setOpen(false)} aria-label="Close cart">×</button>
        </div>
        {lines.length === 0 ? (
          <p className="empty">Your belly is waiting. Add something tasty from the menu.</p>
        ) : (
          <ul className="lines">
            {lines.map((l) => (
              <li key={l.id}>
                <div><b>{l.name}</b><span>{rupee(l.price)} each</span></div>
                <div className="qty">
                  <button onClick={() => change(l.id, -1)} aria-label={'Remove one ' + l.name}>−</button>
                  <span>{l.qty}</span>
                  <button onClick={() => change(l.id, 1)} aria-label={'Add one ' + l.name}>+</button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <div className="total"><span>Total</span><span>{rupee(total)}</span></div>
        <button className="btn btn-red wide" disabled={!count}>Checkout (demo)</button>
      </aside>
    </div>
  )
}
