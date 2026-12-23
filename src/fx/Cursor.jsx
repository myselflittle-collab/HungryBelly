import { useEffect, useRef, useState } from 'react'
import { gsap, reduced, finePointer } from '../motion.js'

// A fork follows the pointer over dishes; an "Add" bubble appears beside add buttons.
// The native pointer stays visible, so the cursor is decoration only.
export default function Cursor() {
  const ref = useRef(null)
  const [mode, setMode] = useState('')
  useEffect(() => {
    if (reduced() || !finePointer()) return
    const el = ref.current
    const xTo = gsap.quickTo(el, 'x', { duration: 0.09, ease: 'power3.out' }), yTo = gsap.quickTo(el, 'y', { duration: 0.09, ease: 'power3.out' })
    const mv = (e) => {
      xTo(e.clientX); yTo(e.clientY)
      const t = e.target.closest?.('[data-cursor]')
      setMode(t ? t.dataset.cursor : '')
    }
    const off = () => setMode('')
    const fo = (e) => e.target.matches?.('input, select, textarea') && off()
    window.addEventListener('pointermove', mv, { passive: true })
    // any scroll, form focus or leaving the window restores the plain native pointer
    window.addEventListener('wheel', off, { passive: true }); window.addEventListener('scroll', off, { passive: true })
    document.addEventListener('focusin', fo); document.addEventListener('pointerleave', off)
    return () => { window.removeEventListener('pointermove', mv); window.removeEventListener('wheel', off); window.removeEventListener('scroll', off); document.removeEventListener('focusin', fo); document.removeEventListener('pointerleave', off) }
  }, [])
  return (
    <div ref={ref} className={'hb-cursor ' + mode} aria-hidden="true">
      <svg className="fork" viewBox="0 0 36 36"><path d="M12 3v10a6 6 0 0 0 4.5 5.8V33h3V18.8A6 6 0 0 0 24 13V3h-2.5v9h-1.6V3h-2.4v9h-1.6V3z" fill="#3A2418" stroke="#FFF4E2" strokeWidth="1.2" /></svg>
      <span className="addb">Add +</span>
    </div>
  )
}
