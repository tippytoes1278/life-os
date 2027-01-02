import { useEffect } from 'react'

// A full-screen moment: check-ins, chapters, celebrations. Keeps the page behind it still.
export default function Full({ label, bg = 'rgb(var(--z950))', color = 'rgb(var(--z50))', className = '', onEscape, children }) {
  useEffect(() => { const was = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = was } }, [])
  useEffect(() => {
    if (!onEscape) return
    const esc = (e) => e.key === 'Escape' && onEscape()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onEscape])
  return (
    <div role="dialog" aria-modal="true" aria-label={label} style={{ background: bg, color, transition: 'background .4s' }}
      className="fixed inset-0 !m-0 z-50 h-[100dvh] overflow-x-hidden overflow-y-auto">
      <div className={`relative mx-auto max-w-md min-h-full ${className}`}>{children}</div>
    </div>
  )
}
