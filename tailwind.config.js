/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: '#FDF6E3',
          warm: '#FAF0DC',
          shadow: '#E8DFC5',
        },
        ink: {
          soft: '#5C5346',
          muted: '#7A7065',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Source Sans 3"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'paper': '0 2px 8px rgba(92, 83, 70, 0.06), 0 8px 24px rgba(92, 83, 70, 0.08)',
        'paper-lg': '0 4px 12px rgba(92, 83, 70, 0.07), 0 12px 32px rgba(92, 83, 70, 0.1)',
        'paper-stack': '0 1px 3px rgba(92, 83, 70, 0.05), 0 6px 20px rgba(92, 83, 70, 0.09)',
      },
      borderRadius: {
        'paper': '0.75rem',
        'paper-lg': '1rem',
      },
    },
  },
  plugins: [],
}
