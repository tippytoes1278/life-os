// Floating dock. Every tab shows its name; the active one is filled.
const ICONS = {
  story: <path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5v-13ZM13 4h5.5c.8 0 1.5.7 1.5 1.5v13c0 .8-.7 1.5-1.5 1.5H13V4Z" />,
  today: <path d="M12 3v2M12 19v2M5 12H3M21 12h-2M6.3 6.3 4.9 4.9M19.1 19.1l-1.4-1.4M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z" />,
  train: <path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" />,
  fuel:  <path d="M12 21c4.4 0 7-3.1 7-7.2C19 9 12 3 12 3S5 9 5 13.8C5 17.9 7.6 21 12 21Zm0-4.5a2.5 2.5 0 0 1-2.5-2.5" />,
  you:   <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9c.6-3.4 3.5-6 7-6s6.4 2.6 7 6" />,
}

export const TABS = [
  { id: 'today', label: 'Today' },
  { id: 'story', label: 'Story' },
  { id: 'train', label: 'Train' },
  { id: 'fuel',  label: 'Fuel' },
  { id: 'you',   label: 'You' },
]

export default function Dock({ tab, onChange }) {
  return (
    <nav aria-label="Main" className="fixed bottom-4 inset-x-0 z-40 flex justify-center px-4 pointer-events-none">
      <div className="pointer-events-auto flex items-center gap-1 rounded-[26px] bg-zinc-900/90 backdrop-blur-xl border border-white/10 p-1.5 shadow-[0_12px_40px_-12px_rgba(0,0,0,.8)]">
        {TABS.map((t) => {
          const active = tab === t.id
          return (
            <button key={t.id} aria-current={active ? 'page' : undefined}
              onClick={() => { navigator.vibrate?.(8); onChange(t.id) }}
              className={`flex flex-col items-center justify-center gap-0.5 w-[62px] h-[52px] rounded-[20px] transition-colors duration-200 ${
                active ? 'bg-zinc-50 text-zinc-950' : 'text-zinc-400 hover:text-zinc-100'}`}>
              <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[t.id]}</svg>
              <span className="text-[11px] font-semibold leading-none">{t.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
