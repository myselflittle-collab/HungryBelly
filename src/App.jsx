// HungryBelly v4: built one section at a time. Step 1: the header.
// The v3 page is kept for reference in src/_v3/ (not loaded).
import Header from './v4/Header.jsx'

export default function App() {
  return (
    <>
      <Header />
      <main className="blank" id="top" aria-label="HungryBelly, under construction" />
    </>
  )
}
