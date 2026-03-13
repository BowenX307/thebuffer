import { useState, useCallback, useRef, useEffect } from 'react'
import Hero from './components/Hero'
import Inkwell from './components/Inkwell'
import Ledger from './components/Ledger'
import Bridge from './components/Bridge'

const PAGES = { home: Hero, inkwell: Inkwell, ledger: Ledger, bridge: Bridge }
const FLIP_MS = 700

export default function App() {
  const [activePage, setActivePage] = useState('home')
  const [nextPage, setNextPage] = useState(null)
  const [flipping, setFlipping] = useState(false)
  const [flipDir, setFlipDir] = useState('forward')
  const timerRef = useRef(null)

  const navigate = useCallback(
    (to, dir) => {
      if (flipping || to === activePage) return
      const direction = dir ?? (to === 'home' ? 'backward' : 'forward')
      setNextPage(to)
      setFlipDir(direction)
      setFlipping(true)
      timerRef.current = setTimeout(() => {
        setActivePage(to)
        setNextPage(null)
        setFlipping(false)
      }, FLIP_MS)
    },
    [flipping, activePage],
  )

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const ActiveComp = PAGES[activePage]
  const NextComp = nextPage ? PAGES[nextPage] : null

  const containerTransform = flipping
    ? flipDir === 'forward'
      ? 'rotateY(-180deg)'
      : 'rotateY(180deg)'
    : 'rotateY(0deg)'

  const backFaceTransform = flipDir === 'forward' ? 'rotateY(180deg)' : 'rotateY(-180deg)'

  return (
    <div className="min-h-screen overflow-hidden bg-paper" style={{ perspective: '1400px' }}>
      <div
        className="relative min-h-screen"
        style={{
          transformStyle: 'preserve-3d',
          transform: containerTransform,
          transition: flipping
            ? `transform ${FLIP_MS}ms cubic-bezier(0.645, 0.045, 0.355, 1.000)`
            : 'none',
        }}
      >
        {/* Front face */}
        <div className="min-h-screen bg-paper" style={{ backfaceVisibility: 'hidden' }}>
          <ActiveComp navigate={navigate} />
        </div>

        {/* Back face — staging page */}
        {NextComp && (
          <div
            className="absolute inset-0 min-h-screen bg-paper"
            style={{ backfaceVisibility: 'hidden', transform: backFaceTransform }}
          >
            <NextComp navigate={navigate} />
          </div>
        )}
      </div>
    </div>
  )
}
