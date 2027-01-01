// Tab bar. Jack sits in the middle; the open tab is filled in its own colour.
import Icon from './Icon'
import Jack from './Jack'

export const TABS = [
  { id: 'today', label: 'Today', icon: 'sun',  on: 'bg-sun text-ink' },
  { id: 'train', label: 'Train', icon: 'bell', on: 'bg-gym text-white' },
  { id: 'story', label: 'Jack' },
  { id: 'fuel',  label: 'Fuel',  icon: 'drop', on: 'bg-pink text-white' },
  { id: 'you',   label: 'You',   icon: 'you',  on: 'bg-lifestyle text-ink' },
]

export default function Dock({ tab, onChange }) {
  return (
    <nav aria-label="Main" className="fixed bottom-0 inset-x-0 z-40 bg-card border-t border-line" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="mx-auto max-w-md h-[76px] px-2.5 pt-2 grid grid-cols-5">
        {TABS.map((t) => {
          const active = tab === t.id
          return (
            <button key={t.id} aria-current={active ? 'page' : undefined} onClick={() => { navigator.vibrate?.(8); onChange(t.id) }}
              className={`tap flex flex-col items-center justify-start gap-1 ${active ? 'text-zinc-50' : 'text-zinc-400'}`}>
              {t.icon
                ? <span className={`w-[54px] h-9 rounded-full grid place-items-center transition-colors ${active ? t.on : ''}`}><Icon name={t.icon} /></span>
                : <span className={`w-16 h-16 -mt-7 rounded-full border-4 overflow-hidden bg-sun transition-colors ${active ? 'border-pink' : 'border-card'}`}><Jack face /></span>}
              <span className="text-[13px] font-extrabold leading-none">{t.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
