import { useEffect } from 'react'
import Icon from './Icon'

// Bottom sheet. Give `title` (and `sub`) for a header with a close button, or only `label` for a plain one.
export default function Sheet({ title, sub, label, onClose, children }) {
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])
  return (
    <div className="fixed inset-0 !m-0 z-50" role="dialog" aria-modal="true" aria-label={label || title}>
      <button aria-label="Close" className="absolute inset-0 w-full bg-ink/60 animate-fade-in" onClick={onClose} />
      <div className="absolute bottom-0 inset-x-0 max-w-md mx-auto max-h-[92dvh] overflow-y-auto rounded-t-[22px] bg-zinc-950 px-4 pt-3 animate-sheet-up" style={{ paddingBottom: 'calc(20px + env(safe-area-inset-bottom))' }}>
        {title && (
          <header className="flex items-start gap-3 pb-2.5">
            <span className="flex-1 pt-1"><h2 className="text-xl font-black text-zinc-50">{title}</h2>{sub && <p className="text-zinc-400">{sub}</p>}</span>
            <button onClick={onClose} aria-label="Close" className="tap w-9 h-9 shrink-0 rounded-full bg-tint text-zinc-50 grid place-items-center"><Icon name="close" className="w-4 h-4" /></button>
          </header>
        )}
        {children}
      </div>
    </div>
  )
}
