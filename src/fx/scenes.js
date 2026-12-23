import { gsap, ScrollTrigger, SplitText, reduced, finePointer, startLenis, magnetic, refreshSoon } from '../motion.js'

// Everything that moves on HungryBelly, section by section. Returns a cleanup function.
export function initScenes(root, { steamBoost }) {
  if (reduced()) { root.classList.add('still'); return () => {} }
  startLenis()
  document.documentElement.classList.add('gsap')
  const mm = gsap.matchMedia()
  const ctx = gsap.context(() => {
    const q = (s) => root.querySelectorAll(s)

    /* 0 · opening curtain: a takeaway lid lifts off the page (≤700 ms) */
    const intro = gsap.timeline({ defaults: { ease: 'power4.out' } })
    intro.to('.curtain .lid', { rotation: -24, y: -40, x: -30, duration: 0.35, ease: 'back.in(1.6)' })
      .to('.curtain', { yPercent: -100, duration: 0.55, ease: 'power4.inOut' }, '-=0.05')
      .set('.curtain', { display: 'none' })

    /* 1 · header */
    intro.from('.top', { y: -80, duration: 0.65 }, 0.35)
      .from('.top .nav a', { y: 12, opacity: 0, stagger: 0.06, duration: 0.5 }, 0.55)
      .from('.top .cart-btn', { y: 12, opacity: 0, duration: 0.5 }, 0.7)

    /* 2 · hero load */
    const title = new SplitText('.hero-title .line > span', { type: 'chars' })
    intro.from('.hero .badge', { y: 20, rotation: -12, opacity: 0, duration: 0.6, ease: 'back.out(2)' }, 0.55)
      .from(title.chars, { yPercent: 110, rotation: 8, duration: 0.85, stagger: 0.018 }, 0.6)
      .from('.hero-lead, .hero .row, .hero .cooked', { y: 24, opacity: 0, stagger: 0.08, duration: 0.6 }, 0.95)
      .from('.feast .burst', { scale: 0.6, rotation: -40, opacity: 0, duration: 1.2 }, 0.7)
      .from('.feast .lay-burger', { y: 120, rotation: -8, opacity: 0, duration: 0.8, ease: 'back.out(1.3)' }, 0.8)
      .from('.feast .lay-pizza', { x: 160, rotation: 30, opacity: 0, duration: 0.8, ease: 'back.out(1.15)' }, 0.92)
      .from('.feast .lay-curry', { x: 120, y: 80, opacity: 0, duration: 0.7, ease: 'back.out(1.15)' }, 1.02)
      .from('.feast .lay-fries', { y: 90, opacity: 0, duration: 0.7, ease: 'back.out(1.4)' }, 1.1)
      .from('.feast .lay-belly', { y: 90, duration: 0.7, ease: 'back.out(1.6)' }, 1.2)
      .from('.feast .sticker', { scale: 0.3, rotation: -60, opacity: 0, duration: 0.6, ease: 'back.out(2)' }, 1.3)
      .from('.feast .bellwrap', { y: 40, opacity: 0, duration: 0.5, ease: 'back.out(2)' }, 1.35)
      .from('.scroll-hint', { opacity: 0, y: 10, duration: 0.5 }, 1.6)

    // the dishes keep breathing (on inner wrappers, so scroll and pointer never fight)
    gsap.to('.lay-burger .bob', { scale: 1.012, duration: 2.5, ease: 'sine.inOut', yoyo: true, repeat: -1 })
    gsap.to('.lay-pizza .bob', { rotation: 1.5, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 })
    gsap.to('.lay-fries .bob', { rotation: -1.5, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 })
    gsap.to('.feast .burst', { rotation: '+=360', duration: 60, ease: 'none', repeat: -1 })

    // pointer depth: back ±5, mid ±12, front ±18
    if (finePointer()) {
      const layers = [['.burst', 4], ['.lay-pizza .par, .lay-belly .par', 9], ['.lay-burger .par, .lay-curry .par, .lay-fries .par', 14]]
      const tos = layers.map(([s, a]) => [gsap.quickTo(s, 'x', { duration: 0.45 }), gsap.quickTo(s, 'y', { duration: 0.45 }), a])
      root.querySelector('.hero').addEventListener('pointermove', (e) => {
        const r = e.currentTarget.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5
        tos.forEach(([x, y, a]) => { x(nx * a * 2); y(ny * a * 2) })
      })
    }

    /* 3 · ORDER UP! — the signature, scroll-scrubbed and fully reversible */
    mm.add('(min-width: 1024px) and (min-height: 700px)', () => {
      const lines = ['smash', 'pizza', 'fries', 'curry']
      const layOf = { smash: '.lay-burger', pizza: '.lay-pizza', fries: '.lay-fries', curry: '.lay-curry' }
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: '.hero', start: 'top 64px', end: '+=720', pin: true, scrub: 0.45, anticipatePin: 1,
          onUpdate: (st) => {
            const p = st.progress
            steamBoost.current = 0.25 + p * 0.75
            lines.forEach((k, i) => root.querySelector('.ol-' + k)?.classList.toggle('done', p > 0.16 + i * 0.09))
            root.querySelector('.feast').classList.toggle('is-served', p > 0.8)
            root.querySelector('.hero').classList.toggle('your-turn', p > 0.88)
          },
        },
      })
      tl.to('.scroll-hint', { opacity: 0, y: -10, duration: 0.05 }, 0)
        .fromTo('.order', { y: -320, rotation: -12, opacity: 0 }, { y: 0, rotation: -3, opacity: 1, duration: 0.14, ease: 'back.out(1.4)' }, 0)
      lines.forEach((k, i) => {
        const at = 0.16 + i * 0.09
        tl.to(layOf[k] + ' .pop', { scale: 1.1, y: -14, duration: 0.05, ease: 'power2.out' }, at)
          .to(layOf[k] + ' .pop', { scale: 1, y: 0, duration: 0.07, ease: 'back.out(3)' }, at + 0.05)
      })
      tl.to('.feast .burst', { scale: 1.1, duration: 0.12, ease: 'power2.out' }, 0.5)
        .to('.lay-belly', { y: -34, duration: 0.12, ease: 'back.out(2)' }, 0.62)
        .to('.bell .striker', { y: 8, duration: 0.025 }, 0.76).to('.bell .striker', { y: 0, duration: 0.04 }, 0.785)
        .fromTo('.bellwrap .ring', { scale: 0.2, opacity: 0.9 }, { scale: 2.6, opacity: 0, duration: 0.1, stagger: 0.03 }, 0.76)
        .to('.order .stub', { rotation: 9, y: 18, x: -6, duration: 0.06, ease: 'power2.out' }, 0.8)          // the ticket tears
        .fromTo('.served', { scale: 2.4, opacity: 0, rotation: 4 }, { scale: 1, opacity: 1, rotation: -10, duration: 0.04, ease: 'power4.in' }, 0.84)
        .to('.feast .pop', { y: 6, duration: 0.02 }, 0.86).to('.feast .pop', { y: 0, duration: 0.05, ease: 'back.out(3)' }, 0.88)
        .fromTo('.gold i', { x: 0, y: 0, scale: 0, opacity: 1 }, { x: (i) => Math.cos(i * 0.29) * (90 + (i % 3) * 40), y: (i) => Math.sin(i * 0.29) * (70 + (i % 4) * 25) - 30, scale: 1, opacity: 0, duration: 0.1, stagger: 0.002 }, 0.84)
        .to('.order', { rotation: 2, x: -30, y: 14, duration: 0.1, ease: 'power2.inOut' }, 0.88)            // swings toward the CTA
        .fromTo('.yourturn', { scale: 0.4, opacity: 0, y: 10 }, { scale: 1, opacity: 1, y: 0, duration: 0.06, ease: 'back.out(2.4)' }, 0.9)
      return () => { steamBoost.current = 0.3 }
    })

    /* 4 · marquee speeds up with scroll velocity, never reverses */
    const track = root.querySelector('.marquee-track')
    if (track) {
      const loop = gsap.to(track, { xPercent: -50, duration: 40, ease: 'none', repeat: -1 })
      root._mq = loop
      ScrollTrigger.create({ trigger: '.marquee', start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? loop.play() : loop.pause()),
        onUpdate: (s) => { const v = Math.min(2.1, 1 + Math.abs(s.getVelocity()) / 1500); gsap.to(loop, { timeScale: v, duration: 0.3, overwrite: true }); gsap.to(loop, { timeScale: 1, duration: 1.2, delay: 0.3 }) } })
      gsap.to('.marquee .star', { rotation: 360, duration: 12, ease: 'none', repeat: -1 })
    }

    /* 5 · offers: printed tickets fall onto the counter */
    splitIn('.offers-h')
    gsap.from('.tickets .ticket', { y: 70, rotation: (i) => [-6, 4, -4][i], opacity: 0, duration: 0.75, stagger: 0.12, ease: 'back.out(1.2)', scrollTrigger: { trigger: '.tickets', start: 'top 80%', once: true } })
    gsap.to('.tickets', { y: -18, ease: 'none', scrollTrigger: { trigger: '.offers', start: 'top bottom', end: 'bottom top', scrub: true } })

    /* 6 · menu header (the counter itself is set up in initCounter) */
    splitIn('.menu-head .h2')
    gsap.from('.menu-head .menu-sub, .menu-head .chips .chip', { y: 18, opacity: 0, stagger: 0.04, duration: 0.5, scrollTrigger: { trigger: '.menu-head', start: 'top 80%', once: true } })

    /* 7 · Belly Box: base rises, lid unfolds, items drop in */
    const bt = gsap.timeline({ scrollTrigger: { trigger: '.boxsec', start: 'top 70%', once: true } })
    bt.from('.box-stage .box-img, .box-stage .box-front', { y: 100, opacity: 0, duration: 0.8, ease: 'power4.out' })
      .from('.box-stage .box-item', { y: -140, opacity: 0, duration: 0.5, stagger: 0.14, ease: 'back.out(1.25)' }, '-=0.3')
      .from('.box-ctl > *', { y: 24, opacity: 0, stagger: 0.08, duration: 0.55 }, 0.2)

    /* 8 · from hungry to happy: a scrubbed delivery journey */
    splitIn('.how .h2')
    const route = root.querySelector('.route path')
    if (route) {
      const L = root.querySelector('.route .mask').getTotalLength(); gsap.set('.route .mask', { strokeDasharray: L })
      const jt = gsap.timeline({ scrollTrigger: { trigger: '.journey', start: 'top 80%', end: 'bottom 35%', scrub: 0.7 } })
      jt.fromTo('.route .mask', { strokeDashoffset: L }, { strokeDashoffset: 0, ease: 'none', duration: 1 }, 0)
        .from('.scene', { y: 60, opacity: 0, stagger: 0.25, duration: 0.3 }, 0)
        .to('.scene:nth-child(2) img', { scale: 1.04, duration: 0.1 }, 0.05).to('.scene:nth-child(2) img', { scale: 1, duration: 0.1 }, 0.35)
        .to('.scene:nth-child(3) img', { scale: 1.04, duration: 0.1 }, 0.38).to('.scene:nth-child(3) img', { scale: 1, duration: 0.1 }, 0.62)
        .to('.scene:nth-child(4) img', { scale: 1.04, duration: 0.1 }, 0.66)
        .to('.scene:nth-child(3) img', { rotation: -6, yoyo: true, repeat: 3, duration: 0.08 }, 0.4)
        .to('.scene:nth-child(4) img', { x: 60, duration: 0.4 }, 0.6)
    }

    /* 9 · reviews: notes pinned to the kitchen wall */
    splitIn('.rev-head .h2')
    gsap.from('.note', { y: -50, rotation: (i) => [-8, 5, -5][i % 3], opacity: 0, duration: 0.75, stagger: 0.12, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.notes', start: 'top 80%', once: true } })
    q('.note').forEach((n, i) => gsap.to(n, { y: -12 - i * 6, ease: 'none', scrollTrigger: { trigger: '.reviews', start: 'top bottom', end: 'bottom top', scrub: true } }))

    /* 10 · booking: step inside Belly's diner */
    const bk = gsap.timeline({ scrollTrigger: { trigger: '.booking', start: 'top 75%', once: true } })
    bk.fromTo('.diner', { clipPath: 'inset(0 100% 0 0 round 28px)' }, { clipPath: 'inset(0 0% 0 0 round 28px)', duration: 0.85, ease: 'power4.inOut' })
      .from('.book-panel', { x: 40, opacity: 0, duration: 0.6, ease: 'power3.out' }, 0.25)
      .from('.book-form label, .book-form .btn', { y: 16, opacity: 0, stagger: 0.07, duration: 0.45 }, 0.5)
    gsap.to('.diner img', { scale: 1.08, ease: 'none', scrollTrigger: { trigger: '.booking', start: 'top bottom', end: 'bottom top', scrub: true } })

    /* 11 · Belly Club */
    const cl = gsap.timeline({ scrollTrigger: { trigger: '.club', start: 'top 80%', once: true } })
    cl.from('.club-belly', { y: 120, duration: 0.7, ease: 'back.out(1.5)' })
      .from('.stampcard', { x: -60, rotation: -5, opacity: 0, duration: 0.6, ease: 'power3.out' }, 0.1)
      .from('.slot', { scale: 0, duration: 0.3, stagger: 0.09, ease: 'back.out(2.4)' }, 0.4)
      .from('.club-copy > *', { y: 20, opacity: 0, stagger: 0.08, duration: 0.5 }, 0.3)

    /* 12 · Night Kitchen footer */
    gsap.from('[data-fcol]', { y: 40, opacity: 0, stagger: 0.1, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: '.fgrid', start: 'top 85%', once: true } })
    const giant = new SplitText('.giant .g1, .giant .g2', { type: 'chars' })
    gsap.from(giant.chars, { yPercent: 110, duration: 1.1, stagger: 0.035, ease: 'power4.out', scrollTrigger: { trigger: '.foot-mark', start: 'top 90%', once: true } })
    gsap.from('.foot-mark .wave', { y: 80, rotation: 12, opacity: 0, duration: 0.7, ease: 'back.out(1.8)', delay: 0.5, scrollTrigger: { trigger: '.foot-mark', start: 'top 90%', once: true } })

    magnetic(root, 0.08)

    function splitIn(sel) {
      root.querySelectorAll(sel).forEach((el) => {
        const s = new SplitText(el, { type: 'lines', mask: 'lines' })
        gsap.from(s.lines, { yPercent: 105, duration: 0.85, stagger: 0.09, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true } })
      })
    }
  }, root)
  refreshSoon()
  return () => { mm.revert(); ctx.revert() }
}

// The horizontal Menu Counter. Re-created whenever the category changes the number of cards.
export function initCounter(root, setPos) {
  if (reduced()) return () => {}
  const mm = gsap.matchMedia()
  mm.add('(min-width: 1024px) and (min-height: 700px)', () => {
    const track = root.querySelector('.counter-track'), sec = root.querySelector('.menu')
    if (!track || root.querySelector('.menu').classList.contains('all') || track.children.length <= 4) return
    const n = track.children.length
    // four whole cards always fit the rail; each step is one card + its 24px gap, so every stop lands on a card edge
    const fit = () => { const cw = (track.parentElement.clientWidth - 72) / 4; track.style.setProperty('--cw', cw + 'px'); return cw + 24 }
    fit()
    const steps = Math.max(0, n - 4), dist = () => steps * fit()
    if (!steps) return
    const tw = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: sec, start: 'top 64px', end: () => '+=' + dist(), pin: true, scrub: 0.7, invalidateOnRefresh: true,
      snap: { snapTo: 1 / steps, duration: { min: 0.2, max: 0.45 }, delay: 0.08, ease: 'power2.inOut' },
      onUpdate: (s) => { root.querySelector('.counter-bar i')?.style.setProperty('transform', `translateX(${s.progress * (100 / 0.12 - 100)}%)`); setPos && setPos(1 + Math.round(s.progress * steps)) } } })
    root._counter = tw.scrollTrigger
    track.querySelectorAll('.dish').forEach((d) => gsap.from(d.querySelector('.dish-art img'), { y: 40, rotation: -6, scale: 0.9, ease: 'back.out(1.6)', duration: 0.6, scrollTrigger: { trigger: d, containerAnimation: tw, start: 'left 95%', once: true } }))
    const onFocus = (e) => { const card = e.target.closest('.dish'); if (!card) return; const st = tw.scrollTrigger, idx = [...track.children].indexOf(card); window.__lenis?.scrollTo(st.start + (st.end - st.start) * Math.min(1, idx / Math.max(1, n - 4)), { immediate: true }) }
    track.addEventListener('focusin', onFocus)
    return () => { track.removeEventListener('focusin', onFocus); root._counter = null }
  })
  ScrollTrigger.refresh()
  return () => mm.revert()
}
// prev / next buttons step one card along the pinned counter
export function stepCounter(root, dir) {
  const st = root._counter, track = root.querySelector('.counter-track')
  if (!st || !track) { track?.parentElement.scrollBy({ left: dir * 326, behavior: 'smooth' }); return }
  const n = track.children.length, step = (st.end - st.start) / Math.max(1, n - 4)
  window.__lenis?.scrollTo(Math.min(st.end, Math.max(st.start, window.scrollY + dir * step)), { duration: 0.6 })
}
