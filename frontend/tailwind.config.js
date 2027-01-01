/** @type {import('tailwindcss').Config} */
// Bright "sunset" look: white ground by day, plum-black at night (follows the phone's setting).
// The zinc scale runs from ink (50) to ground (950) and flips at night, so every screen follows along.
// Values live in src/index.css. Solid brand colours stay the same day and night.
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      screens: { short: { raw: '(max-height: 720px)' } },
      fontFamily: {
        sans: ['Figtree', 'system-ui', 'sans-serif'],
      },
      colors: {
        zinc: Object.fromEntries([50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((n) => [n, v(`z${n}`)])),
        card: v('card'), tint: v('tint'), line: v('line'), ink: '#1B1020',
        pink: '#E0186C', sun: '#FFC53D', orange: '#FF7A45', violet: '#7B22D9', oats: '#8C4DF0', night: '#2B1460',
        gym: '#2F5BFF', business: '#FFC53D', lifestyle: '#3DE0A6',
      },
      // The same colours, dark enough to read as text on white (and light enough at night)
      textColor: {
        gym: v('blue-text'), business: v('sun-text'), lifestyle: v('mint-text'), pink: v('pink-text'), danger: v('red-text'),
      },
      backgroundImage: {
        sunset: 'linear-gradient(172deg,#7B22D9 0%,#D9166F 40%,#FF6A3D 72%,#FFC53D 100%)',
        hot: 'linear-gradient(45deg,#FFC53D,#FF5A4A 40%,#E0186C 65%,#7B22D9)',
        gymday: 'linear-gradient(165deg,#2F5BFF 0%,#5B33F0 60%,#A928D8 100%)',
        fuel: 'linear-gradient(170deg,#FF8A2B 0%,#F2415A 58%,#D9166F 100%)',
        road: 'linear-gradient(165deg,#7B22D9 0%,#D9166F 62%,#E8452F 100%)',
        dusk: 'linear-gradient(178deg,#3A0F7A 0%,#A3179B 46%,#FF5A4A 100%)',
      },
      keyframes: {
        'page-in':  { from: { opacity: 0, transform: 'translateY(10px)' }, to: { opacity: 1, transform: 'none' } },
        'fade-in':  { from: { opacity: 0 }, to: { opacity: 1 } },
        'sheet-up': { from: { transform: 'translateY(100%)' }, to: { transform: 'none' } },
        'breathe':  { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-5px)' } },
        'cheer':    { '0%,100%': { transform: 'none' }, '30%': { transform: 'translateY(-16px) scale(1.03)' }, '55%': { transform: 'translateY(0) scale(1.04,.96)' } },
        'pop':      { '0%': { opacity: 0, transform: 'scale(.8)' }, '60%': { opacity: 1, transform: 'scale(1.06)' }, '100%': { transform: 'none' } },
      },
      animation: {
        'page-in':  'page-in 240ms cubic-bezier(.2,.8,.2,1) backwards',
        'fade-in':  'fade-in 200ms ease-out backwards',
        'sheet-up': 'sheet-up 280ms cubic-bezier(.2,.9,.2,1) both',
        'breathe':  'breathe 3.4s ease-in-out infinite',
        'cheer':    'cheer 900ms cubic-bezier(.2,.8,.2,1) 2',
        'pop':      'pop 380ms cubic-bezier(.2,.8,.2,1) both',
      },
    },
  },
  plugins: [],
}
