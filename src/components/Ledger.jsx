import { useState, useEffect } from 'react'
import { MOODS } from './MoodIcons'
import MoodCalendar from './MoodCalendar'

const todayKey = () => new Date().toISOString().slice(0, 10)

const formatDate = () =>
  new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  })

const loadEntry = (key) => {
  try { return JSON.parse(localStorage.getItem('ledger_' + key)) || null }
  catch { return null }
}

const saveEntry = (key, data) => {
  localStorage.setItem('ledger_' + key, JSON.stringify(data))
}

const Ledger = ({ navigate }) => {
  const key = todayKey()
  const [selected, setSelected] = useState(null)
  const [note, setNote] = useState('')
  const [saved, setSaved] = useState(false)
  const [hovered, setHovered] = useState(null)

  useEffect(() => {
    const entry = loadEntry(key)
    if (entry) {
      setSelected(entry.mood)
      setNote(entry.note || '')
      setSaved(true)
    }
  }, [key])

  const handleSave = () => {
    if (!selected) return
    saveEntry(key, { mood: selected, note })
    setSaved(true)
  }

  const currentMood = MOODS.find((m) => m.id === selected)

  return (
    <div className="min-h-screen flex flex-col items-center px-6 py-12 bg-paper">
      {/* Back button */}
      <button
        onClick={() => navigate('home')}
        className="absolute top-6 left-6 text-ink-muted text-sm hover:text-ink-soft transition-colors"
      >
        ← Back
      </button>

      <div className="w-full max-w-lg mt-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-ink-soft mb-2">
            The Daily Ledger
          </h1>
          <p className="font-sans text-sm text-ink-muted italic font-light">{formatDate()}</p>
        </div>

        {/* Today's mood card */}
        <div className="paper-surface no-overlay border border-paper-shadow/40 px-8 py-8 mb-6">
          {saved && currentMood ? (
            <div className="text-center">
              <p className="font-sans text-xs text-ink-muted/50 uppercase tracking-widest mb-5">
                Today's weather
              </p>
              <div className="flex justify-center mb-3">
                <currentMood.Icon size={72} active />
              </div>
              <p className="font-serif text-2xl text-ink-soft font-semibold mb-1">
                {currentMood.label}
              </p>
              <p className="font-sans text-sm text-ink-muted italic mb-6">{currentMood.sublabel}</p>
              {note && (
                <p className="font-sans text-sm text-ink-muted leading-relaxed border-t border-paper-shadow/30 pt-5 text-left">
                  {note}
                </p>
              )}
              <button
                onClick={() => setSaved(false)}
                className="mt-6 font-sans text-xs text-ink-muted/50 hover:text-ink-muted transition-colors underline underline-offset-2"
              >
                Edit today's entry
              </button>
            </div>
          ) : (
            <>
              <p className="font-sans text-sm text-ink-muted text-center mb-6">
                How's the weather inside today?
              </p>

              {/* Mood picker */}
              <div className="flex justify-between items-end gap-1 mb-8">
                {MOODS.map((mood) => {
                  const isActive = selected === mood.id
                  const isHovered = hovered === mood.id
                  return (
                    <button
                      key={mood.id}
                      onClick={() => setSelected(mood.id)}
                      onMouseEnter={() => setHovered(mood.id)}
                      onMouseLeave={() => setHovered(null)}
                      className={`
                        flex-1 flex flex-col items-center gap-1.5 py-3 px-1 rounded-paper
                        transition-all duration-200 outline-none
                        ${
                          isActive
                            ? 'bg-paper-warm shadow-paper border border-paper-shadow/50'
                            : isHovered
                            ? 'bg-paper-warm/50'
                            : ''
                        }
                      `}
                      aria-label={mood.label}
                      aria-pressed={isActive}
                    >
                      <mood.Icon size={44} active={isActive || isHovered} />
                      <span
                        className={`
                          font-sans text-xs leading-tight text-center transition-colors
                          ${isActive ? 'text-ink-soft font-medium' : 'text-ink-muted/60'}
                        `}
                      >
                        {mood.label}
                      </span>
                    </button>
                  )
                })}
              </div>

              {/* Optional note */}
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="A few words, if you'd like… (optional)"
                rows={2}
                className="w-full bg-transparent resize-none outline-none font-sans text-sm text-ink-soft placeholder:text-ink-muted/40 placeholder:italic leading-relaxed border-b border-paper-shadow/40 pb-2 focus:border-paper-shadow/70 transition-colors mb-6"
              />

              <div className="flex justify-center">
                <button
                  onClick={handleSave}
                  disabled={!selected}
                  className={`
                    font-sans text-sm px-8 py-3 rounded-paper border transition-all duration-300
                    ${
                      selected
                        ? 'border-paper-shadow/60 text-ink-muted hover:text-ink-soft hover:border-paper-shadow hover:shadow-paper cursor-pointer'
                        : 'border-paper-shadow/20 text-ink-muted/30 cursor-default'
                    }
                  `}
                >
                  Record for today
                </button>
              </div>
            </>
          )}
        </div>

        {/* Monthly calendar */}
        <div className="paper-surface no-overlay border border-paper-shadow/30 px-6 py-6">
          <p className="font-sans text-xs text-ink-muted/50 uppercase tracking-widest mb-5 text-center">
            Monthly overview
          </p>
          <MoodCalendar />
        </div>
      </div>
    </div>
  )
}

export default Ledger
