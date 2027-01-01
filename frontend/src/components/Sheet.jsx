import { useEffect } from 'react'

// Bottom sheet. Give `title` + `color` for the bold coloured top, or neither for a plain sheet.
export default function Sheet({ title, sub, color, on = '#fff', label, onClose, children }) {
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])
  return (
    <div className="fixed inset-0 !m-0 z-50" role="dialog" aria-modal="true" aria-label={label || title}>
      <button aria-label="Close" className="absolute inset-0 w-full bg-[#1B1020]/70" onClick={onClose} />
      <div className="absolute bottom-0 inset-x-0 max-w-md mx-auto max-h-[92dvh] overflow-y-auto rounded-t-[32px] bg-card animate-sheet-up">
        {title && (
          <header className="px-6 pt-6 pb-5" style={{ background: color, color: on }}>
            <h2 className="text-[32px] leading-none font-black">{title}</h2>
            {sub && <p className="mt-2 text-[15px] font-bold leading-snug">{sub}</p>}
          </header>
        )}
        <div className="px-6 pt-3" style={{ paddingBottom: 'calc(28px + env(safe-area-inset-bottom))' }}>{children}</div>
      </div>
    </div>
  )
}
