// Short confirmation above the tab bar, with an optional action such as Undo
export default function Toast({ text, action, onAction }) {
  return (
    <div role="status" className="fixed inset-x-0 !m-0 z-40 px-4 animate-sheet-up" style={{ bottom: 'calc(112px + env(safe-area-inset-bottom))' }}>
      <div className="mx-auto max-w-[416px] min-h-[60px] flex items-center gap-3 rounded-[22px] bg-ink text-white pl-5 pr-2 py-2 ring-1 ring-white/15">
        <span className="flex-1 text-[15px] font-bold leading-tight">{text}</span>
        {action && <button onClick={onAction} className="tap h-11 px-5 rounded-2xl bg-sun text-ink text-[15px] font-black">{action}</button>}
      </div>
    </div>
  )
}
