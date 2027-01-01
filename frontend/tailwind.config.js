/** @type {import('tailwindcss').Config} */
// The "Body" look: pale green ground, ink, one vermilion accent. Small type, lots of numbers.
// The zinc scale runs from ink (50) to ground (950) and flips at night, so every screen follows along.
// Values live in src/index.css. `tint` is a raised panel, `card` is a well inside a panel.
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      screens: { short: { raw: '(max-height: 720px)' }, slim: { raw: '(max-width: 379px)' } },
      fontFamily: { sans: ['Archivo', 'system-ui', 'sans-serif'] },
      fontSize: {
        xs: ['11px', '14px'], sm: ['12px', '16px'], base: ['13px', '18px'], lg: ['15px', '20px'], xl: ['17px', '22px'],
        '2xl': ['19px', '24px'], '3xl': ['21px', '26px'], '4xl': ['26px', '30px'], '5xl': ['34px', '36px'],
      },
      fontWeight: { bold: '600', extrabold: '650', black: '700' },
      borderRadius: { '2xl': '14px', '3xl': '18px' },
      colors: {
        zinc: Object.fromEntries([50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((n) => [n, v(`z${n}`)])),
        card: v('card'), tint: v('tint'), line: v('line'), deep: v('deep'), ink: '#14211A',
        acc: '#FF4A1C', peach: '#FFB38F', sage: '#A9C77F',
      },
      // The same colours, dark enough to read as text by day and light enough at night
      textColor: { acc: v('acc-text'), sage: v('sage-text'), danger: v('red-text') },
      keyframes: {
        'page-in':  { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'none' } },
        'fade-in':  { from: { opacity: 0 }, to: { opacity: 1 } },
        'sheet-up': { from: { transform: 'translateY(60px)', opacity: 0 }, to: { transform: 'none', opacity: 1 } },
        'writing':  { from: { transform: 'scaleX(.04)' }, to: { transform: 'scaleX(.96)' } },
        'pop':      { '0%': { opacity: 0, transform: 'scale(.85)' }, '60%': { opacity: 1, transform: 'scale(1.05)' }, '100%': { transform: 'none' } },
        'hot':      { '0%,100%': { transform: 'scale(1)' }, '50%': { transform: 'scale(1.35)' } },
      },
      animation: {
        'page-in':  'page-in 220ms cubic-bezier(.2,.8,.2,1) backwards',
        'fade-in':  'fade-in 200ms ease-out backwards',
        'sheet-up': 'sheet-up 340ms cubic-bezier(.3,.8,.2,1) both',
        'pop':      'pop 320ms cubic-bezier(.2,.8,.2,1) both',
        'writing':  'writing 75s cubic-bezier(.1,.7,.3,1) both',
        'hot':      'hot 1.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
