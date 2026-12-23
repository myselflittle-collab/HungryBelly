import { useState } from 'react'
import { FaFacebookF, FaInstagram, FaXTwitter, FaYoutube, FaLinkedinIn } from 'react-icons/fa6'
import EmberCanvas from './EmberCanvas.jsx'

const SOCIAL = [[FaFacebookF, 'Facebook', 'https://www.facebook.com/'], [FaInstagram, 'Instagram', 'https://www.instagram.com/'], [FaXTwitter, 'X', 'https://x.com/'], [FaYoutube, 'YouTube', 'https://www.youtube.com/'], [FaLinkedinIn, 'LinkedIn', 'https://www.linkedin.com/']]
const QUICK = [['Home', '#'], ['Our story', '#story'], ['Offers', '#deals'], ['Build your box', '#box'], ['Book a table', '#book'], ['Contact', '#visit']]

export default function Footer({ ART, onCategory }) {
  const [email, setEmail] = useState('')
  const [state, setState] = useState('idle')   // idle | bad | sending | done
  const submit = (e) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setState('bad'); return }
    setState('sending'); setTimeout(() => setState('done'), 700)
  }
  return (
    <footer className="foot" id="visit">
      <EmberCanvas />
      <div className="wrap fgrid">
        <div className="fcol brandcol" data-fcol>
          <a href="#" className="fbrand"><img src={ART('belly-head')} alt="" width="54" height="54" /><span className="wordmark">Hungry<b>Belly</b></span></a>
          <p>Smash burgers, wood-fired pizzas and comforting desi bowls, cooked fresh in a very happy kitchen.</p>
          <div className="social">{SOCIAL.map(([I, l, h]) => <a key={l} href={h} target="_blank" rel="noopener noreferrer" aria-label={`${l} (opens in a new tab)`}><I size={16} /></a>)}</div>
        </div>
        <nav className="fcol" data-fcol aria-label="Footer">
          <h4>Quick links</h4>
          <ul>{QUICK.map(([l, h]) => <li key={l}><a className="flink" href={h}>{l}</a></li>)}</ul>
          <h4 className="mt">Menu</h4>
          <ul className="cats">{[['Burgers', '#menu'], ['Pizza', '#menu'], ['Desi bowls', '#menu'], ['Desserts', '#menu'], ['Drinks', '#box']].map(([c, h]) => <li key={c}><a className="flink" href={h} onClick={() => onCategory(c)}>{c}</a></li>)}</ul>
        </nav>
        <div className="fcol" data-fcol>
          <h4>Visit HungryBelly</h4>
          <dl className="hours"><dt>Mon – Thu</dt><dd>11 AM – 11 PM</dd><dt>Fri – Sun</dt><dd>11 AM – 12 AM</dd></dl>
          <address>
            <span>Plot 21, Saheed Nagar</span><span>Bhubaneswar, Odisha 751007</span>
            <a className="flink" href="tel:+919876500042">+91 98765 00042</a>
            <a className="flink" href="mailto:hello@hungrybelly.example">hello@hungrybelly.example</a>
            <a className="dir" href="https://www.google.com/maps/search/Saheed+Nagar+Bhubaneswar" target="_blank" rel="noopener noreferrer">Get directions ↗</a>
          </address>
          <small className="demo-note">Fictional restaurant · sample contact details</small>
        </div>
        <div className="fcol news" data-fcol>
          <h4>Belly Letter</h4>
          <p>New dishes, secret deals and one very good joke a month.</p>
          <form onSubmit={submit} noValidate>
            <label className="sr" htmlFor="nl">Email address</label>
            <input id="nl" type="email" placeholder="you@email.com" value={email} onChange={(e) => { setEmail(e.target.value); if (state !== 'done') setState('idle') }} aria-invalid={state === 'bad'} disabled={state === 'done'} />
            {state === 'bad' && <span className="err" role="alert">That email looks a little undercooked.</span>}
            <button className={'btn btn-mustard wide ' + state} disabled={state === 'sending' || state === 'done'}>{state === 'done' ? 'You’re on the list ✓' : state === 'sending' ? 'Subscribing…' : 'Subscribe'}</button>
            <p className="ok" role="status">{state === 'done' ? 'See you at the next bite! (Demo — no emails are sent.)' : ''}</p>
          </form>
          {state === 'done' && <img className="nl-belly" src={ART('belly-party')} alt="" />}
        </div>
      </div>
      <div className="wrap foot-mark">
        <span className="giant" aria-label="HungryBelly"><span className="g1">Hungry</span><b className="g2">Belly</b></span>
        <img className="wave" src={ART('belly-wave')} alt="" loading="lazy" />
      </div>
      <div className="wrap legal"><span>© 2026 HungryBelly</span><a href="#">Privacy</a><a href="#">Terms</a><span>Fictional restaurant concept · Concept & art direction: Purnananda Mishra</span></div>
    </footer>
  )
}
