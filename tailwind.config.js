/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Cabinet Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['Satoshi', 'system-ui', 'sans-serif'],
      },
      colors: {
        paper: v('paper'), surface: v('surface'), ink: v('ink'), muted: v('muted'), line: v('line'),
        pine: v('pine'), 'pine-2': v('pine-2'), 'pine-soft': v('pine-soft'), 'on-pine': v('on-pine'),
        calm: v('calm'), busy: v('busy'), crunch: v('crunch'), urgent: v('urgent'), plum: v('plum'),
        'calm-ink': v('calm-ink'), 'busy-ink': v('busy-ink'), 'crunch-ink': v('crunch-ink'), saffron: '#F5A623',
        night: '#0E1024',
      },
      borderRadius: { card: '22px' },
      boxShadow: {
        card: '0 1px 2px rgba(17,19,39,.04), 0 10px 30px -16px rgba(17,19,39,.18)',
        lift: '0 1px 2px rgba(17,19,39,.05), 0 18px 40px -18px rgba(17,19,39,.28)',
        pop: '0 24px 60px -20px rgba(17,19,39,.45)',
        glow: '0 10px 24px -10px rgb(var(--pine) / .65)',
      },
      maxWidth: { content: '1240px' },
    },
  },
  plugins: [],
};
