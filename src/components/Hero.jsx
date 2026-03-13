import { useState } from 'react'

const Hero = ({ navigate }) => {
  const [hovered, setHovered] = useState(null)

  const cards = [
    {
      id: 'inkwell',
      title: 'The Private Inkwell',
      tagline: 'Write freely. Burn after.',
      to: 'inkwell',
      icon: '✒',
    },
    {
      id: 'ledger',
      title: 'The Daily Ledger',
      tagline: 'One mood. One mark. Each day.',
      to: 'ledger',
      icon: '☁',
    },
    {
      id: 'bridge',
      title: 'The Shared Bridge',
      tagline: 'Words softened before they land.',
      to: 'bridge',
      icon: '〜',
    },
  ]

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center px-6 overflow-hidden">
      <div className="relative z-10 w-full max-w-2xl mx-auto text-center">
        {/* Title */}
        <div className="mb-14 mt-6">
          <h1 className="font-serif text-6xl sm:text-7xl md:text-8xl font-semibold text-ink-soft tracking-tight mb-4">
            The Buffer
          </h1>
          <p className="font-sans text-base text-ink-muted font-light italic">
            A safe harbor for the unsaid words.
          </p>
        </div>

        {/* Three tabs — side by side, minimal */}
        <div className="grid grid-cols-3 gap-4">
          {cards.map((card) =>
            card.disabled ? (
              <div
                key={card.id}
                className="flex flex-col items-center text-center px-4 py-5 rounded-paper border border-paper-shadow/20 opacity-35 cursor-default select-none"
              >
                <span className="text-lg mb-2" aria-hidden>{card.icon}</span>
                <h2 className="font-serif text-sm sm:text-base font-semibold text-ink-soft mb-1 leading-snug">
                  {card.title}
                </h2>
                <p className="font-sans text-xs text-ink-muted leading-relaxed">{card.tagline}</p>
                <span className="mt-3 font-sans text-xs text-ink-muted/40 italic">Coming soon</span>
              </div>
            ) : (
              <button
                key={card.id}
                onClick={() => navigate(card.to)}
                onMouseEnter={() => setHovered(card.id)}
                onMouseLeave={() => setHovered(null)}
                className={`
                  flex flex-col items-center text-center px-4 py-5 rounded-paper
                  border transition-all duration-200 ease-out cursor-pointer
                  ${
                    hovered === card.id
                      ? 'border-paper-shadow/50 bg-paper-shadow/10 shadow-paper -translate-y-0.5'
                      : 'border-paper-shadow/30 bg-transparent'
                  }
                `}
              >
                <span className="text-lg mb-2 opacity-75" aria-hidden>{card.icon}</span>
                <h2 className="font-serif text-sm sm:text-base font-semibold text-ink-soft mb-1 leading-snug">
                  {card.title}
                </h2>
                <p className="font-sans text-xs text-ink-muted leading-relaxed">{card.tagline}</p>
                <span
                  className={`
                    mt-3 font-sans text-xs text-ink-muted/60
                    transition-all duration-200
                    ${hovered === card.id ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1'}
                  `}
                >
                  Enter →
                </span>
              </button>
            ),
          )}
        </div>
      </div>
    </section>
  )
}

export default Hero
