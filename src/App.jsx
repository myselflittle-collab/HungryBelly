import { useEffect, useMemo, useRef, useState } from 'react'
import { ART, BOX, CATS, DISHES, REVIEWS, rupee } from './data.js'
import { reducedMotion, useReveal } from './useReveal.js'
import { Burst, CartIcon, Flame, GoodMoodSticker, Leaf, Spark, Star, VegMark } from './Bits.jsx'

const PROMO = 'BELLY20'

export default function App() {
  const [cat, setCat] = useState('All favourites')
  const [shownCat, setShownCat] = useState('All favourites')
  const [leaving, setLeaving] = useState(false)
  const [cart, setCart] = useState(() => { try { return JSON.parse(localStorage.getItem('hb-cart')) || {} } catch { return {} } })
  const [open, setOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [promo, setPromo] = useState(false)
  const [codeApplied, setCodeApplied] = useState(false)
  const [pulse, setPulse] = useState(0)
  const [stuck, setStuck] = useState(false)
  const [box, setBox] = useState({ main: 'smash', side: 'masala', drink: 'choc' })
  const [boxBump, setBoxBump] = useState('')
  const [jump, setJump] = useState(0)
  const [mqPaused, setMqPaused] = useState(false)
  const [booked, setBooked] = useState(false)
  const [stamps, setStamps] = useState(() => { try { return +localStorage.getItem('hb-stamps') || 3 } catch { return 3 } })
  const [stampAnim, setStampAnim] = useState(false)
  const cartBtn = useRef(null)
  const heroRef = useRef(null)
  const toastTimer = useRef(0)

  useReveal([shownCat])

  useEffect(() => { try { localStorage.setItem('hb-cart', JSON.stringify(cart)) } catch {} }, [cart])
  useEffect(() => { try { localStorage.setItem('hb-stamps', String(stamps)) } catch {} }, [stamps])

  // header becomes sticky once the hero starts leaving the screen
  useEffect(() => {
    const el = heroRef.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => { setStuck(e.intersectionRatio < 0.85); el.classList.toggle('paused', !e.isIntersecting) }, { threshold: [0, 0.85, 1] })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Escape closes the cart
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])

  const say = (msg) => {
    setToast(msg)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 3000)
  }

  const pickCat = (c) => {
    if (c === cat) return
    setCat(c)
    setLeaving(true)
    setTimeout(() => { setShownCat(c); setLeaving(false) }, reducedMotion() ? 0 : 130)
    maybePromo()
  }

  const maybePromo = () => {
    try {
      if (sessionStorage.getItem('hb-promo')) return
      sessionStorage.setItem('hb-promo', '1')
    } catch {}
    setTimeout(() => setPromo(true), 1200)
  }

  // the food thumbnail arcs from the card into the cart button
  const fly = (fromEl, img) => {
    const to = cartBtn.current
    if (!fromEl || !to || reducedMotion() || !fromEl.animate) return
    const a = fromEl.getBoundingClientRect(), b = to.getBoundingClientRect()
    const g = document.createElement('img')
    g.src = img; g.alt = ''; g.className = 'flyer'
    const size = 84
    g.style.left = a.left + a.width / 2 - size / 2 + 'px'
    g.style.top = a.top + a.height / 2 - size / 2 + 'px'
    document.body.appendChild(g)
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2)
    g.animate([
      { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 140}px) scale(.8) rotate(-14deg)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(.22) rotate(10deg)`, opacity: 0.6 },
    ], { duration: 550, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' }).onfinish = () => { g.remove(); setPulse((p) => p + 1) }
  }

  const change = (id, by, fromEl) => {
    setCart((c) => {
      const q = (c[id] || 0) + by
      const n = { ...c }
      if (q <= 0) delete n[id]; else n[id] = q
      return n
    })
    if (by > 0) {
      const d = DISHES.find((x) => x.id === id)
      if (fromEl && d) fly(fromEl, d.img)
      else setPulse((p) => p + 1)
      if (by > 0 && !cart[id]) say('Nice choice! Added to your belly bag.')
      maybePromo()
    }
  }

  // Belly Box lives in the cart as its own line
  const boxMain = BOX.mains.find((m) => m.id === box.main)
  const boxSide = BOX.sides.find((m) => m.id === box.side)
  const boxDrink = BOX.drinks.find((m) => m.id === box.drink)
  const boxPrice = BOX.base + boxMain.extra + boxSide.extra + boxDrink.extra
  const pickBox = (part, id) => { setBox((b) => ({ ...b, [part]: id })); setBoxBump(part + id) }
  const addBox = (e) => {
    const key = `box:${box.main}:${box.side}:${box.drink}`
    setCart((c) => ({ ...c, [key]: (c[key] || 0) + 1 }))
    fly(e.currentTarget, boxMain.img)
    setJump((j) => j + 1)
    say('Belly Box packed! It’s in your bag.')
  }

  const lines = useMemo(() => Object.entries(cart).map(([id, qty]) => {
    if (id.startsWith('box:')) {
      const [, m, s, d] = id.split(':')
      const mm = BOX.mains.find((x) => x.id === m), ss = BOX.sides.find((x) => x.id === s), dd = BOX.drinks.find((x) => x.id === d)
      if (!mm || !ss || !dd) return null
      return { id, qty, name: 'Belly Box', sub: `${mm.label} · ${ss.label} · ${dd.label}`, price: BOX.base + mm.extra + ss.extra + dd.extra, img: mm.img }
    }
    const d = DISHES.find((x) => x.id === id)
    return d ? { id, qty, name: d.name, sub: rupee(d.price) + ' each', price: d.price, img: d.img } : null
  }).filter(Boolean), [cart])
  const count = lines.reduce((a, l) => a + l.qty, 0)
  const subtotal = lines.reduce((a, l) => a + l.qty * l.price, 0)
  const discount = codeApplied ? Math.round(subtotal * 0.2) : 0
  const delivery = subtotal === 0 || subtotal - discount >= 499 ? 0 : 40
  const total = subtotal - discount + delivery

  const copyCode = async () => {
    try { await navigator.clipboard.writeText(PROMO) } catch {}
    setCodeApplied(true)
    say(`Code ${PROMO} copied and applied — 20% off!`)
  }
  const goto = (id) => document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })

  const shown = shownCat === 'All favourites' ? DISHES : DISHES.filter((d) => d.cat === shownCat)

  const stamp = () => {
    setStampAnim(true)
    setTimeout(() => setStampAnim(false), 700)
    setStamps((s) => (s >= 5 ? 1 : s + 1))
    if (stamps + 1 === 5) say('5 stamps! Your next treat is on Belly. (demo)')
  }

  return (
    <div className="page">
      <a className="skip" href="#menu">Skip to the menu</a>

      <header className={'top' + (stuck ? ' stuck' : '')}>
        <div className="wrap top-in">
          <a href="#" className="brand" aria-label="HungryBelly home">
            <img src={ART('belly-head')} alt="" width="46" height="46" />
            <span className="wordmark">Hungry<b>Belly</b></span>
          </a>
          <nav className="nav" aria-label="Main">
            <a href="#menu">Menu</a><a href="#story">Our Story</a><a href="#deals">Deals</a><a href="#book">Book a Table</a>
          </nav>
          <button ref={cartBtn} key={pulse} className={'cart-btn' + (pulse ? ' pulse' : '')} onClick={() => setOpen(true)} aria-label={`Open cart, ${count} items`}>
            <CartIcon /> Cart ({count})
          </button>
        </div>
      </header>

      {/* HERO */}
      <section className="hero" ref={heroRef}>
        <div className="wrap hero-in">
          <div className="hero-copy">
            <div className="badge load l1">Fresh from our kitchen</div>
            <h1 className="hero-title" aria-label="Big cravings. Bigger bites.">
              <span className="line"><span className="load l2">Big cravings.</span></span>
              <span className="line red"><span className="load l3">Bigger bites.</span></span>
            </h1>
            <p className="hero-lead load l4">Smash burgers, wood-fired pizzas and comforting desi favourites. Freshly made for whatever your belly is craving.</p>
            <div className="row load l5">
              <a href="#menu" className="btn btn-red">Explore the menu <span aria-hidden="true">→</span></a>
              <a href="#book" className="btn btn-cream">Book a table</a>
            </div>
            <p className="cooked load l6"><Flame /> Cooked fresh. Served happy.</p>
          </div>

          <div className="feast" aria-label="Illustration of a smash burger, pizza, butter chicken and masala fries, with Belly the mascot peeking out">
            <Burst className="burst" />
            <img className="f pizza" src={ART('margherita')} alt="" />
            <img className="f fries" src={ART('fries-masala')} alt="" />
            <img className="f belly-peek" src={ART('belly-peek')} alt="" />
            <img className="f burger" src={ART('smash-burger')} alt="" />
            <img className="f curry" src={ART('butter-chicken')} alt="" />
            <Leaf className="drift d1" /><Leaf className="drift d2" /><Spark className="drift d3" /><Spark className="drift d4" />
            <GoodMoodSticker className="sticker" />
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className={'marquee' + (mqPaused ? ' paused' : '')}>
        <button className="mq-pause" onClick={() => setMqPaused((p) => !p)} aria-label={mqPaused ? 'Play scrolling banner' : 'Pause scrolling banner'}>{mqPaused ? '▶' : '❚❚'}</button>
        <div className="marquee-track" aria-hidden="true">
          {Array.from({ length: 2 }).map((_, k) => (
            <span key={k}>{['Freshly made', 'Big flavours', 'Good moods', 'Repeat', 'Freshly made', 'Big flavours', 'Good moods', 'Repeat'].map((w, i) => <span key={i}>{w}<Star /></span>)}</span>
          ))}
        </div>
      </div>

      {/* OFFERS */}
      <section id="deals" className="wrap offers">
        <h2 className="h2 offers-h" data-reveal>A little extra happiness.</h2>
        <div className="tickets">
          <button className="ticket t-red" data-reveal style={{ '--d': '0ms' }} onClick={copyCode}>
            <span className="t-kicker">First order</span>
            <span className="t-big">20% OFF</span>
            <span className="t-sub">Your first order · Use <b>{PROMO}</b></span>
            <span className="t-cta">{codeApplied ? 'Applied ✓' : 'Grab the deal →'}</span>
            <img src={ART('smash-burger')} alt="" className="t-img" />
          </button>
          <button className="ticket t-mustard" data-reveal style={{ '--d': '90ms' }} onClick={() => goto('box')}>
            <span className="t-kicker">The Belly Box</span>
            <span className="t-big">₹399</span>
            <span className="t-sub">Main + side + drink</span>
            <span className="t-cta">Build your box →</span>
            <img src={ART('fries-masala')} alt="" className="t-img" />
          </button>
          <button className="ticket t-brown" data-reveal style={{ '--d': '180ms' }} onClick={() => { pickCat('Pizza'); goto('menu') }}>
            <span className="t-kicker">Pizza party</span>
            <span className="t-big">2 for ₹599</span>
            <span className="t-sub">Selected pizzas</span>
            <span className="t-cta">Explore pizzas →</span>
            <img src={ART('pizza-slice')} alt="" className="t-img" />
          </button>
        </div>
      </section>

      {/* MENU */}
      <section id="menu" className="menu">
        <div className="wrap">
          <div className="menu-head" data-reveal>
            <h2 className="h2 cream">What are we craving today?</h2>
            <p className="menu-sub">Find your flavour. We’ll handle the delicious part.</p>
            <div className="chips" role="tablist" aria-label="Menu categories">
              {CATS.map((c) => (
                <button key={c} role="tab" aria-selected={c === cat} className={'chip' + (c === cat ? ' on' : '')} onClick={() => pickCat(c)}>{c}</button>
              ))}
            </div>
          </div>
          <div className={'grid3' + (leaving ? ' leaving' : '')}>
            {shown.map((d, i) => (
              <article key={shownCat + d.id} className="dish" data-reveal style={{ '--d': `${(i % 3) * 60}ms` }}>
                <div className="dish-art">
                  <span className="splash" style={{ background: d.splash }} />
                  <img src={d.img} alt={d.name} loading="lazy" width="440" height="400" />
                  {d.badge && <span className="dish-badge">{d.badge}</span>}
                </div>
                <div className="dish-body">
                  <div className="dish-title"><VegMark veg={d.veg} /><h3>{d.name}</h3></div>
                  <p>{d.desc}</p>
                  <div className="dish-foot">
                    <span className="price">{rupee(d.price)}</span>
                    {cart[d.id] ? (
                      <div className="qty">
                        <button onClick={() => change(d.id, -1)} aria-label={'Remove one ' + d.name}>−</button>
                        <span aria-live="polite">{cart[d.id]}</span>
                        <button onClick={(e) => change(d.id, 1, e.currentTarget.closest('.dish').querySelector('img'))} aria-label={'Add one ' + d.name}>+</button>
                      </div>
                    ) : (
                      <button className="add" onClick={(e) => change(d.id, 1, e.currentTarget.closest('.dish').querySelector('img'))}>Add +</button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* BELLY BOX */}
      <section id="box" className="boxsec">
        <div className="wrap box-in">
          <div data-reveal className="box-reveal"><div className={'box-stage' + (boxBump ? ' wobble' : '')} aria-label={`Your Belly Box: ${boxMain.label}, ${boxSide.label} and ${boxDrink.label}`}>
            <img key={'bb' + boxBump} className="box-img" src={ART('box-open')} alt="" />
            <img key={'m' + box.main} className={'box-item bi-main' + (boxBump.startsWith('main') ? ' bump' : '')} src={boxMain.img} alt="" />
            <img key={'s' + box.side} className={'box-item bi-side' + (boxBump.startsWith('side') ? ' bump' : '')} src={boxSide.img} alt="" />
            <img key={'bf' + boxBump} className="box-front" src={ART('box-front')} alt="" />
            {jump > 0 && <img key={'j' + jump} className="box-party" src={ART('belly-party')} alt="" />}
            <img key={'d' + box.drink} className={'box-item bi-drink' + (boxBump.startsWith('drink') ? ' bump' : '')} src={boxDrink.img} alt="" />
          </div></div>
          <div className="box-ctl" data-reveal>
            <p className="eyebrow">Build your Belly Box · from ₹399</p>
            <h2 className="h2">Your hunger.<br />Your rules.</h2>
            <p className="box-lead">Pick a main, throw in a side and seal the deal with something to sip.</p>
            {[['main', '1', 'Pick your main', BOX.mains], ['side', '2', 'Make it crispy', BOX.sides], ['drink', '3', 'Something to sip', BOX.drinks]].map(([part, n, label, opts]) => (
              <fieldset key={part} className="pick">
                <legend><span className="num">{n}</span>{label}</legend>
                <div className="opts">
                  {opts.map((o) => (
                    <label key={o.id} className={'opt' + (box[part] === o.id ? ' on' : '')}>
                      <input type="radio" name={part} checked={box[part] === o.id} onChange={() => pickBox(part, o.id)} />
                      <img src={o.img} alt="" />
                      <span>{o.label}{o.extra ? <small> +₹{o.extra}</small> : ''}</span>
                      <span className="tick" aria-hidden="true">✓</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
            <div className="box-total"><span>Your box</span><b key={boxPrice}>{rupee(boxPrice)}</b></div>
            <button className="btn btn-red wide tall" onClick={addBox}>Add my Belly Box <span aria-hidden="true">→</span></button>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="story" className="wrap how">
        <h2 className="h2 center" data-reveal>From hungry to happy.</h2>
        <div className="journey" data-reveal>
          <svg className="route" viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true"><path d="M60 80 C 230 -10, 330 150, 500 70 S 780 -10, 940 80" /></svg>
          {[['belly-phone', 'Pick your cravings', 'Find whatever makes your belly happy.'], ['belly-chef', 'We work our magic', 'Fresh ingredients meet a very happy kitchen.'], ['belly-scooter', 'Happiness arrives', 'At your doorstep or your favourite table.']].map(([img, t, s], i) => (
            <div className="scene" key={img} style={{ '--d': `${200 + i * 220}ms` }}>
              <img src={ART(img)} alt="" loading="lazy" />
              <h3>{t}</h3><p>{s}</p>
            </div>
          ))}
        </div>
      </section>

      {/* REVIEWS */}
      <section className="reviews">
        <div className="wrap rev-in">
          <div data-reveal className="rev-head">
            <h2 className="h2 cream">Good food. Happy bellies.</h2>
            <p className="sample">Sample reviews for this portfolio concept</p>
          </div>
          <div className="notes">
            {REVIEWS.map((r, i) => (
              <figure key={r.who} className="note" data-reveal style={{ '--tilt': r.tilt + 'deg', '--d': i * 120 + 'ms' }}>
                <span className="tape" aria-hidden="true" />
                <div className="stars" aria-label="5 out of 5">{[0, 1, 2, 3, 4].map((k) => <Star key={k} filled />)}</div>
                <blockquote>“{r.text}”</blockquote>
                <figcaption>— {r.who}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* BOOKING */}
      <section id="book" className="wrap booking">
        <div className="diner" data-reveal><img src={ART('diner')} alt="Illustrated HungryBelly diner booth with a checkered tablecloth, warm lamps and a pizza on the table" loading="lazy" /></div>
        <div className="book-panel" data-reveal>
          <h2 className="h2 cream">We’ve saved<br />you a seat.</h2>
          <p>{booked ? 'Table held! See you soon. (Portfolio demo — no real reservation.)' : 'Your favourite people. Your favourite food. Your table is waiting.'}</p>
          <form className="book-form" onSubmit={(e) => { e.preventDefault(); setBooked(true) }}>
            <label>Choose a date<input type="date" defaultValue="2026-12-26" /></label>
            <label>Time<input type="time" defaultValue="19:00" /></label>
            <label>Guests<select defaultValue="2">{[1, 2, 3, 4, 5, 6, 8].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'person' : 'people'}</option>)}</select></label>
            <button type="submit" className="btn btn-mustard">{booked ? 'Booked ✓' : 'Reserve my table'}</button>
          </form>
          <small>Interactive portfolio demonstration — no real reservation.</small>
        </div>
      </section>

      {/* BELLY CLUB */}
      <section className="wrap club">
        <div className="club-card" data-reveal>
          <img className={'club-belly' + (stampAnim ? ' stamping' : '')} src={ART('belly-stamp')} alt="" loading="lazy" />
          <div className="stampcard">
            <p className="eyebrow">The Belly Club · sample card</p>
            <div className="slots">{[1, 2, 3, 4, 5].map((n) => <span key={n} className={'slot' + (n <= stamps ? ' got' : '') + (n === stamps && stampAnim ? ' just' : '')}>{n <= stamps ? <img src={ART('belly-head')} alt="" /> : n}</span>)}</div>
            <p className="slot-note">{stamps} of 5 stamps · {5 - stamps === 0 ? 'treat unlocked!' : `${5 - stamps} until your treat`}</p>
          </div>
          <div className="club-copy">
            <h2 className="h2">Good taste deserves good perks.</h2>
            <p>Collect Belly stamps with every qualifying order. Your next treat might be on us.</p>
            <button className="btn btn-red" onClick={stamp}>Collect a stamp (demo)</button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="foot">
        <div className="wrap foot-cols">
          <p className="foot-hi">See you at the next bite.</p>
          <div><h4>Explore</h4><a href="#menu">Menu</a><a href="#deals">Deals</a><a href="#book">Book a table</a></div>
          <div><h4>Come hungry</h4><p>Open daily<br />11 AM – 11 PM<br />[YOUR ADDRESS]</p></div>
        </div>
        <div className="wrap foot-mark" data-reveal>
          <span className="giant">Hungry<b>Belly</b></span>
          <img className="wave" src={ART('belly-wave')} alt="" loading="lazy" />
        </div>
        <p className="wrap credit">A fictional restaurant concept by Purnananda Mishra.</p>
      </footer>

      {/* mobile cart bar */}
      {count > 0 && (
        <button className="mbar" onClick={() => setOpen(true)}>
          <span>{count} {count === 1 ? 'item' : 'items'} · {rupee(total)}</span><b>View cart →</b>
        </button>
      )}

      {/* promo nudge */}
      {promo && !codeApplied && !open && (
        <div className="promo" role="dialog" aria-label="Offer">
          <img src={ART('belly-party')} alt="" />
          <div><b>Hey, hungry human!</b><p>Get 20% off your first order with {PROMO}.</p>
            <div className="promo-row"><button className="btn btn-red sm" onClick={() => { copyCode(); setPromo(false) }}>Use code</button><button className="link" onClick={() => setPromo(false)}>No thanks</button></div>
          </div>
        </div>
      )}

      <div className={'toast' + (toast ? ' show' : '')} role="status" aria-live="polite">{toast}</div>

      {/* CART */}
      <div className={'scrim' + (open ? ' show' : '')} onClick={() => setOpen(false)} />
      <aside className={'drawer' + (open ? ' open' : '')} aria-hidden={!open} aria-label="Your Belly Bag">
        <div className="drawer-head">
          <h2>Your Belly Bag</h2>
          <button className="x" onClick={() => { setOpen(false); cartBtn.current?.focus() }} aria-label="Close cart">×</button>
        </div>
        {lines.length === 0 ? (
          <div className="empty">
            <img src={ART('belly-sad')} alt="" />
            <p>Your belly bag is feeling a little lonely.</p>
            <a href="#menu" className="link" onClick={() => setOpen(false)}>Find something delicious →</a>
          </div>
        ) : (
          <ul className="lines">
            {lines.map((l) => (
              <li key={l.id}>
                <img src={l.img} alt="" />
                <div className="ln"><b>{l.name}</b><span>{l.sub}</span></div>
                <div className="qty sm">
                  <button onClick={() => change(l.id, -1)} aria-label={'Remove one ' + l.name}>−</button>
                  <span>{l.qty}</span>
                  <button onClick={() => change(l.id, 1)} aria-label={'Add one ' + l.name}>+</button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <div className="sums">
          <div><span>Subtotal</span><span>{rupee(subtotal)}</span></div>
          {codeApplied && <div className="off"><span>{PROMO} (20% off)</span><span>−{rupee(discount)}</span></div>}
          <div><span>Delivery {delivery === 0 && subtotal > 0 ? '(free over ₹499)' : ''}</span><span>{rupee(delivery)}</span></div>
          <div className="tot"><span>Total</span><span>{rupee(total)}</span></div>
          {!codeApplied && subtotal > 0 && <button className="link" onClick={copyCode}>Apply {PROMO}</button>}
          <button className="btn btn-red wide" disabled={!count}>Checkout (demo)</button>
          <button className="link" onClick={() => setOpen(false)}>Keep exploring</button>
        </div>
      </aside>
    </div>
  )
}
