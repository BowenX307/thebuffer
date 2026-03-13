import { useState } from 'react'
import { MOODS } from './MoodIcons'

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const pad = (n) => String(n).padStart(2, '0')

const getMonthEntries = (year, month) => {
  const prefix = `ledger_${year}-${pad(month)}`
  const entries = {}
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key && key.startsWith(prefix)) {
      const dateStr = key.replace('ledger_', '')
      try {
        entries[dateStr] = JSON.parse(localStorage.getItem(key))
      } catch {}
    }
  }
  return entries
}

// Returns 0=Mon … 6=Sun offset for the first day of the month
const firstDayOffset = (year, month) => {
  const day = new Date(year, month - 1, 1).getDay() // 0=Sun
  return day === 0 ? 6 : day - 1
}

const daysInMonth = (year, month) => new Date(year, month, 0).getDate()

const MiniMoodIcon = ({ moodId, size = 22 }) => {
  const mood = MOODS.find((m) => m.id === moodId)
  if (!mood) return null
  return <mood.Icon size={size} active />
}

export default function MoodCalendar() {
  const today = new Date()
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth() + 1)

  const entries = getMonthEntries(year, month)
  const totalDays = daysInMonth(year, month)
  const offset = firstDayOffset(year, month)

  const todayStr = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`

  const prevMonth = () => {
    if (month === 1) { setYear(y => y - 1); setMonth(12) }
    else setMonth(m => m - 1)
  }
  const nextMonth = () => {
    const now = new Date()
    if (year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1)) return
    if (month === 12) { setYear(y => y + 1); setMonth(1) }
    else setMonth(m => m + 1)
  }

  const isCurrentMonth =
    year === today.getFullYear() && month === today.getMonth() + 1

  const monthLabel = new Date(year, month - 1, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  // Build cells: empty slots + day cells
  const cells = []
  for (let i = 0; i < offset; i++) cells.push(null)
  for (let d = 1; d <= totalDays; d++) cells.push(d)

  return (
    <div className="w-full">
      {/* Month nav */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={prevMonth}
          className="text-ink-muted/60 hover:text-ink-muted text-sm transition-colors px-1"
          aria-label="Previous month"
        >
          ‹
        </button>
        <span className="font-serif text-sm text-ink-muted tracking-wide">{monthLabel}</span>
        <button
          onClick={nextMonth}
          disabled={isCurrentMonth}
          className={`text-sm transition-colors px-1 ${
            isCurrentMonth
              ? 'text-ink-muted/20 cursor-default'
              : 'text-ink-muted/60 hover:text-ink-muted'
          }`}
          aria-label="Next month"
        >
          ›
        </button>
      </div>

      {/* Week day headers */}
      <div className="grid grid-cols-7 mb-1">
        {WEEK_DAYS.map((d) => (
          <div key={d} className="text-center font-sans text-xs text-ink-muted/40 py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-y-1">
        {cells.map((day, i) => {
          if (!day) return <div key={`empty-${i}`} />
          const dateStr = `${year}-${pad(month)}-${pad(day)}`
          const entry = entries[dateStr]
          const isToday = dateStr === todayStr
          const isFuture = new Date(dateStr) > today

          return (
            <div
              key={dateStr}
              className={`
                flex flex-col items-center justify-center py-1 rounded-lg
                transition-colors
                ${isToday ? 'bg-paper-shadow/20' : ''}
                ${isFuture ? 'opacity-25' : ''}
              `}
            >
              {entry ? (
                <MiniMoodIcon moodId={entry.mood} size={22} />
              ) : (
                <span
                  className={`font-sans text-xs ${
                    isToday ? 'text-ink-soft font-medium' : 'text-ink-muted/40'
                  }`}
                >
                  {day}
                </span>
              )}
              {entry && (
                <span className="font-sans text-xs text-ink-muted/40 leading-none mt-0.5">
                  {day}
                </span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
