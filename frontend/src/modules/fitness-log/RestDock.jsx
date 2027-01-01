const C = 2 * Math.PI * 26
export const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

// Takes the button's place between sets and counts down. useSession buzzes at zero.
export default function RestDock({ left, len, next, onMore, onSkip, skip }) {
  return (
    <div className="fixed bottom-0 inset-x-0 z-30 bg-zinc-950">
      <div className="max-w-md mx-auto px-2.5 pt-2" style={{ paddingBottom: 'calc(14px + env(safe-area-inset-bottom))' }}>
        <div role="timer" aria-label="Rest" className="h-[94px] rounded-[30px] px-3 flex items-center gap-2.5 text-white animate-sheet-up" style={{ background: 'linear-gradient(120deg,#4A1C9C,#A3178C)' }}>
          <svg viewBox="0 0 62 62" className="w-[62px] h-[62px] shrink-0 -rotate-90" aria-hidden="true">
            <circle cx="31" cy="31" r="26" fill="none" stroke="#FFFFFF40" strokeWidth="9" />
            <circle cx="31" cy="31" r="26" fill="none" stroke="#FFC53D" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${(left / len) * C} 200`} />
          </svg>
          <div className="flex-1 min-w-0">
            <p className="text-[34px] leading-none font-black tabular-nums">{mmss(left)}</p>
            <p className="mt-0.5 text-sm leading-tight font-bold line-clamp-2">{next}</p>
          </div>
          <button onClick={onMore} aria-label="Add 30 seconds" className="tap w-[60px] h-[52px] rounded-[19px] bg-white/20 font-black">+30s</button>
          <button onClick={onSkip} className="tap w-[66px] h-[52px] rounded-[19px] bg-white text-ink font-black">{skip}</button>
        </div>
      </div>
    </div>
  )
}
