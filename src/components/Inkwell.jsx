import { useState, useRef } from 'react'

const BURN_DURATION = 2200

const Inkwell = ({ navigate }) => {
  const [text, setText] = useState('')
  const [phase, setPhase] = useState('idle') // idle | burning | ash | done
  const timeoutRef = useRef(null)

  const handleBurn = () => {
    if (!text.trim() || phase !== 'idle') return
    setPhase('burning')
    timeoutRef.current = setTimeout(() => {
      setPhase('ash')
      setTimeout(() => {
        setText('')
        setPhase('done')
        setTimeout(() => setPhase('idle'), 1200)
      }, 600)
    }, BURN_DURATION)
  }

  const isEmpty = text.trim().length === 0

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12 bg-paper">
      {/* Back button */}
      <button
        onClick={() => navigate('home')}
        className="absolute top-6 left-6 text-ink-muted text-sm hover:text-ink-soft transition-colors"
      >
        ← Back
      </button>

      <div className="w-full flex flex-col items-center">
        {/* Header */}
        <div className="text-center mb-8">
          <span className="text-3xl opacity-70" aria-hidden>✒</span>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-ink-soft mt-2 mb-2">
            The Private Inkwell
          </h1>
          <p className="font-sans text-sm text-ink-muted italic font-light">
            Write freely. Nothing leaves this page.
          </p>
        </div>

        {/* Paper writing surface — 61.8% viewport (golden ratio) */}
        <div
          className="paper-surface no-overlay relative overflow-hidden border border-paper-shadow/40"
          style={{ width: '61.8vw', height: '61.8vh', minWidth: 280, minHeight: 320 }}
        >
          {/* Lined paper effect */}
          <div
            className="absolute inset-0 pointer-events-none"
            aria-hidden
            style={{
              backgroundImage:
                'repeating-linear-gradient(transparent, transparent 31px, rgba(92,83,70,0.07) 31px, rgba(92,83,70,0.07) 32px)',
              backgroundPositionY: '48px',
            }}
          />

          {/* Burn overlay */}
          {phase === 'burning' && (
            <div className="absolute inset-0 pointer-events-none z-10 burn-overlay" aria-hidden />
          )}

          {/* Textarea */}
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={phase !== 'idle'}
            placeholder="Say what you need to say…"
            className={`
              relative z-0 w-full h-full bg-transparent resize-none outline-none
              font-sans text-base leading-8 text-ink-soft
              placeholder:text-ink-muted/40 placeholder:italic
              px-8 pt-12 pb-8
              transition-all duration-300
              ${phase === 'burning' ? 'burn-text' : ''}
              ${phase === 'ash' || phase === 'done' ? 'opacity-0' : ''}
            `}
            style={{ lineHeight: '32px' }}
          />
        </div>

        {/* Burn button */}
        <div className="mt-6 flex justify-center">
          {phase === 'idle' && (
            <button
              onClick={handleBurn}
              disabled={isEmpty}
              className={`
                font-sans text-sm px-8 py-3 rounded-paper
                border transition-all duration-300
                ${
                  isEmpty
                    ? 'border-paper-shadow/30 text-ink-muted/40 cursor-default'
                    : 'border-paper-shadow/60 text-ink-muted hover:text-ink-soft hover:border-paper-shadow hover:shadow-paper cursor-pointer'
                }
              `}
            >
              Gone with the ink
            </button>
          )}
          {phase === 'burning' && (
            <span className="font-sans text-sm text-ink-muted/60 italic animate-pulse">
              Burning…
            </span>
          )}
          {(phase === 'ash' || phase === 'done') && (
            <span className="font-sans text-sm text-ink-muted/50 italic fade-in">
              Gone. Just like that.
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export default Inkwell
