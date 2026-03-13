// Hand-drawn style SVG weather mood icons

const strokeProps = {
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  fill: 'none',
}

export const MoodSunny = ({ size = 56, active = false }) => (
  <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden>
    {/* Sun rays */}
    {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => {
      const rad = (deg * Math.PI) / 180
      const x1 = 28 + Math.cos(rad) * 13
      const y1 = 28 + Math.sin(rad) * 13
      const x2 = 28 + Math.cos(rad) * 18
      const y2 = 28 + Math.sin(rad) * 18
      return (
        <line
          key={i}
          x1={x1} y1={y1} x2={x2} y2={y2}
          stroke={active ? '#c9821a' : '#7A7065'}
          strokeWidth="2"
          {...strokeProps}
        />
      )
    })}
    {/* Sun circle */}
    <circle
      cx="28" cy="28" r="9"
      stroke={active ? '#c9821a' : '#7A7065'}
      strokeWidth="2"
      fill={active ? 'rgba(251,191,36,0.18)' : 'transparent'}
      {...strokeProps}
    />
    {/* Subtle smile inside — happy feel */}
    <path
      d="M24.5 29 Q28 31.5 31.5 29"
      stroke={active ? '#c9821a' : '#7A7065'}
      strokeWidth="1.5"
      {...strokeProps}
    />
  </svg>
)

export const MoodPartlyCloudy = ({ size = 56, active = false }) => (
  <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden>
    {/* Small sun behind */}
    {[0, 60, 120, 180, 240, 300].map((deg, i) => {
      const rad = (deg * Math.PI) / 180
      const x1 = 22 + Math.cos(rad) * 9
      const y1 = 22 + Math.sin(rad) * 9
      const x2 = 22 + Math.cos(rad) * 13
      const y2 = 22 + Math.sin(rad) * 13
      return (
        <line
          key={i}
          x1={x1} y1={y1} x2={x2} y2={y2}
          stroke={active ? '#c9821a' : '#7A7065'}
          strokeWidth="1.8"
          {...strokeProps}
        />
      )
    })}
    <circle
      cx="22" cy="22" r="6.5"
      stroke={active ? '#c9821a' : '#7A7065'}
      strokeWidth="1.8"
      fill={active ? 'rgba(251,191,36,0.15)' : 'transparent'}
      {...strokeProps}
    />
    {/* Cloud in front */}
    <path
      d="M17 35 Q17 29 23 29 Q24 25 29 25.5 Q34 25.5 34.5 30 Q38 30 38 34.5 Q38 38 34 38 L19 38 Q15 38 15 35 Z"
      stroke={active ? '#5b8ab5' : '#7A7065'}
      strokeWidth="1.8"
      fill={active ? 'rgba(147,197,253,0.2)' : 'transparent'}
      {...strokeProps}
    />
  </svg>
)

export const MoodCloudy = ({ size = 56, active = false }) => (
  <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden>
    {/* Back cloud (lighter) */}
    <path
      d="M22 27 Q22 22 27 22 Q28.5 18.5 33 19 Q37.5 19 38 23 Q41 23 41 27 Q41 30 38 30 L24 30 Q21 30 21 27 Z"
      stroke={active ? '#7A7065' : '#7A7065'}
      strokeWidth="1.6"
      fill="transparent"
      {...strokeProps}
      opacity="0.4"
    />
    {/* Front cloud */}
    <path
      d="M13 36 Q13 30 19 30 Q20.5 26 26 26.5 Q32 26.5 32.5 31 Q36.5 31 37 35.5 Q37 39.5 33 39.5 L16 39.5 Q12 39.5 12 36 Z"
      stroke={active ? '#5b7a99' : '#7A7065'}
      strokeWidth="2"
      fill={active ? 'rgba(148,163,184,0.2)' : 'transparent'}
      {...strokeProps}
    />
  </svg>
)

export const MoodRainy = ({ size = 56, active = false }) => (
  <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden>
    {/* Cloud */}
    <path
      d="M13 30 Q13 24 19 24 Q20.5 20 26 20.5 Q32 20.5 32.5 25 Q36.5 25 37 29.5 Q37 33.5 33 33.5 L16 33.5 Q12 33.5 12 30 Z"
      stroke={active ? '#4a7aa8' : '#7A7065'}
      strokeWidth="2"
      fill={active ? 'rgba(96,165,250,0.15)' : 'transparent'}
      {...strokeProps}
    />
    {/* Rain drops */}
    {[[19, 37, 22, 43], [25, 39, 28, 45], [31, 37, 34, 43]].map(([x1, y1, x2, y2], i) => (
      <line
        key={i}
        x1={x1} y1={y1} x2={x2} y2={y2}
        stroke={active ? '#3b82f6' : '#7A7065'}
        strokeWidth="2"
        {...strokeProps}
      />
    ))}
  </svg>
)

export const MoodStormy = ({ size = 56, active = false }) => (
  <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden>
    {/* Dark cloud */}
    <path
      d="M11 29 Q11 23 17 23 Q18.5 19 24 19.5 Q30 19.5 30.5 24 Q34.5 24 35 28.5 Q35 32.5 31 32.5 L14 32.5 Q10 32.5 10 29 Z"
      stroke={active ? '#374151' : '#7A7065'}
      strokeWidth="2"
      fill={active ? 'rgba(100,116,139,0.22)' : 'transparent'}
      {...strokeProps}
    />
    {/* Lightning bolt */}
    <path
      d="M25 33 L21 41 L26 40 L22 49"
      stroke={active ? '#eab308' : '#7A7065'}
      strokeWidth="2.2"
      {...strokeProps}
    />
    {/* Rain drops (lighter) */}
    {[[14, 35, 16.5, 40], [33, 33, 35.5, 38]].map(([x1, y1, x2, y2], i) => (
      <line
        key={i}
        x1={x1} y1={y1} x2={x2} y2={y2}
        stroke={active ? '#60a5fa' : '#7A7065'}
        strokeWidth="1.8"
        opacity="0.7"
        {...strokeProps}
      />
    ))}
  </svg>
)

export const MOODS = [
  {
    id: 'sunny',
    label: 'Wonderful',
    sublabel: 'Sunny and bright',
    Icon: MoodSunny,
  },
  {
    id: 'partly-cloudy',
    label: 'Pretty good',
    sublabel: 'Mostly fine',
    Icon: MoodPartlyCloudy,
  },
  {
    id: 'cloudy',
    label: 'Okay',
    sublabel: 'So-so',
    Icon: MoodCloudy,
  },
  {
    id: 'rainy',
    label: 'A bit down',
    sublabel: 'Cloudy inside',
    Icon: MoodRainy,
  },
  {
    id: 'stormy',
    label: 'Really rough',
    sublabel: 'Having a hard time',
    Icon: MoodStormy,
  },
]
