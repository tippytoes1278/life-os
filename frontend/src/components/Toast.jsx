// Short confirmation above the tab bar, with an optional action such as Undo
export default function Toast({ text, action, onAction }) {
  return (
    <div role="status" className="fixed inset-x-0 !m-0 z-40 px-3 animate-sheet-up" style={{ bottom: 'calc(70px + env(safe-area-inset-bottom))' }}>
      <div className="mx-auto max-w-[420px] min-h-[48px] flex items-center gap-3 rounded-[16px] bg-tint text-zinc-50 pl-4 pr-1.5 py-1.5 shadow-[0_6px_24px_#14211a40]">
        <span className="flex-1 font-bold">{text}</span>
        {action && <button onClick={onAction} className="tap h-10 px-4 rounded-xl bg-acc text-ink font-black">{action}</button>}
      </div>
    </div>
  )
}
