// One line-icon set for the whole app
const PATHS = {
  swap: 'M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4',
  play: 'M7 4.500l12 7.500-12 7.500Z', lock: 'M6 11h12v9H6ZM8.500 11V8a3.500 3.500 0 0 1 7 0v3',
  book: 'M12 6.5C10 5 7 4.500 3.500 4.800v13.400c3.500-.3 6.500.2 8.500 1.700 2-1.500 5-2 8.500-1.700V4.800C17 4.500 14 5 12 6.500ZM12 6.500v13.400',
  sun: 'M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.4 1.4M17.6 17.6L19 19M19 5l-1.4 1.4M6.4 17.6L5 19M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z',
  bell: 'M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11',
  drop: 'M12 21c4.4 0 7-3.1 7-7.2C19 9 12 3 12 3S5 9 5 13.8C5 17.9 7.6 21 12 21Z',
  moon: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z',
  you: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM5 21c.6-3.4 3.5-6 7-6s6.4 2.6 7 6',
  check: 'M5 13l4 4L19 7', plus: 'M12 5v14M5 12h14', close: 'M6 6l12 12M18 6L6 18',
  next: 'M5 12h14M13 6l6 6-6 6', back: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7',
  image: 'M4 5h16v14H4ZM4 16l5-5 4 4 3-3 4 4M15.500 8.500v.1',
  send: 'M12 20V5M5 11l7-7 7 7', camera: 'M4 8h3l2-3h6l2 3h3v11H4ZM12 9.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z',
}

export default function Icon({ name, className = 'w-6 h-6', weight = 2.4, label }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}><path d={PATHS[name]} /></svg>
  )
}
