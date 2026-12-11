/** @type {import('tailwindcss').Config} */
// "Workshop at night": ink-violet neutrals (zinc is remapped so every screen inherits them),
// one signature violet, and a colour per avatar track (cobalt gym, thread-gold business, jade lifestyle).
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans:  ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        story: ['Newsreader', 'Georgia', 'serif'],
      },
      colors: {
        zinc: {
          50: '#F8F7FA', 100: '#EFEDF3', 200: '#DEDAE6', 300: '#C3BDD2', 400: '#9A93AE',
          500: '#6F6887', 600: '#4E4764', 700: '#363049', 800: '#262236', 900: '#1A1726', 950: '#110F1A',
        },
        violet: {
          300: '#C9C0FF', 400: '#A596FF', 500: '#8470FF', 600: '#6A52F5', 700: '#5640D6',
        },
        gym:       { DEFAULT: '#4F7BFF', soft: '#4F7BFF26' },
        business:  { DEFAULT: '#F2B53A', soft: '#F2B53A26' },
        lifestyle: { DEFAULT: '#34C9A0', soft: '#34C9A026' },
        surface: { DEFAULT: '#1A1726', raised: '#262236' },
      },
      keyframes: {
        'page-in':  { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'none' } },
        'line-in':  { from: { opacity: 0, transform: 'translateY(6px)', filter: 'blur(4px)' }, to: { opacity: 1, transform: 'none', filter: 'none' } },
        'sheet-up': { from: { transform: 'translateY(100%)' }, to: { transform: 'none' } },
        'sew':      { from: { strokeDashoffset: 'var(--len)' }, to: { strokeDashoffset: 'var(--to)' } },
        'breathe':  { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-2px)' } },
        'cheer':    { '0%,100%': { transform: 'none' }, '25%': { transform: 'translateY(-10px) scale(1.04)' }, '45%': { transform: 'translateY(0) scale(1.06,.95)' }, '65%': { transform: 'translateY(-4px)' } },
        'pop':      { '0%': { opacity: 0, transform: 'scale(.9)' }, '60%': { opacity: 1, transform: 'scale(1.03)' }, '100%': { transform: 'none' } },
      },
      animation: {
        'page-in':  'page-in 220ms cubic-bezier(.2,.8,.2,1) backwards',
        'line-in':  'line-in 600ms cubic-bezier(.2,.8,.2,1) both',
        'sheet-up': 'sheet-up 280ms cubic-bezier(.2,.9,.2,1) both',
        'breathe':  'breathe 4s ease-in-out infinite',
        'cheer':    'cheer 900ms cubic-bezier(.2,.8,.2,1) 2',
        'pop':      'pop 420ms cubic-bezier(.2,.8,.2,1) both',
      },
    },
  },
  plugins: [],
}
