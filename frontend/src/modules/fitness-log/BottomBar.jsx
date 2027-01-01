// The one big button at the bottom of every workout screen
export default function BottomBar({ color = 'blue', disabled, onClick, children }) {
  return (
    <div className="fixed bottom-0 inset-x-0 z-30 bg-zinc-950">
      <div className="max-w-md mx-auto px-4 pt-3" style={{ paddingBottom: 'calc(22px + env(safe-area-inset-bottom))' }}>
        <button onClick={onClick} disabled={disabled} className={`w-full min-h-[64px] px-3 py-2 rounded-[22px] text-xl leading-tight ${disabled ? 'bg-line font-black text-zinc-400' : `chunk chunk-${color}`}`}>{children}</button>
      </div>
    </div>
  )
}
