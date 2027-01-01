// Floating tab bar. Jack sits in the middle; the open tab's icon is lit.
import Icon from './Icon'
import Jack from './Jack'

export const TABS = [
  { id: 'today', label: 'Today', icon: 'sun' },
  { id: 'train', label: 'Train', icon: 'bell' },
  { id: 'story', label: 'Jack' },
  { id: 'fuel',  label: 'Fuel',  icon: 'drop' },
  { id: 'you',   label: 'You',   icon: 'you' },
]

export default function Dock({ tab, onChange }) {
  return (
    <nav aria-label="Main" className="fixed bottom-0 inset-x-0 z-40 px-3 pointer-events-none" style={{ paddingBottom: 'calc(10px + env(safe-area-inset-bottom))' }}>
      <div className="mx-auto max-w-[420px] h-[52px] grid grid-cols-5 rounded-[18px] bg-ink dark:bg-[#2b3a30] pointer-events-auto">
        {TABS.map((t) => {
          const on = tab === t.id
          return (
            <button key={t.id} aria-current={on ? 'page' : undefined} onClick={() => { navigator.vibrate?.(8); onChange(t.id) }}
              className={`tap flex flex-col items-center justify-center gap-0.5 ${on ? 'text-white' : 'text-[#b9c6b6]'}`}>
              {t.icon ? <Icon name={t.icon} weight={2} className={`w-5 h-5 ${on ? 'text-[#FF6A42]' : ''}`} />
                : <span className={`w-6 h-6 -mt-1 rounded-full overflow-hidden bg-[#DCE5CC] ${on ? 'ring-2 ring-acc' : ''}`}><Jack face /></span>}
              <span className="text-[11px] font-medium leading-none">{t.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
