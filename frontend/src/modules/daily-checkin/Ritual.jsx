// The finish line of each check-in. Morning: the workshop lights come on. Evening: they go out, one by one.
const WIN = Array.from({ length: 24 }, (_, i) => ({ x: 34 + (i % 8) * 30, y: 120 + Math.floor(i / 8) * 26, d: (i * 7) % 24 }))

export default function Ritual({ kind, onDone, unlocked }) {
  const morning = kind === 'morning'
  return (
    <div className="fixed inset-0 !m-0 h-[100dvh] z-50 flex flex-col items-center justify-center px-8 text-center bg-zinc-950" role="dialog" aria-modal="true">
      <svg viewBox="0 0 300 230" className="w-full max-w-sm" aria-hidden="true">
        <defs>
          <radialGradient id="sky-glow"><stop offset="0" stopColor={morning ? '#F2B53A' : '#34C9A0'} stopOpacity=".35" /><stop offset="1" stopColor="#110F1A" stopOpacity="0" /></radialGradient>
        </defs>
        <circle cx="150" cy={morning ? 90 : 60} r="110" fill="url(#sky-glow)" />
        <circle cx={morning ? 150 : 225} cy={morning ? 98 : 48} r={morning ? 26 : 14} fill={morning ? '#F2B53A' : '#EFEDF3'}
          style={{ animation: `ritual-${morning ? 'rise' : 'set'} 1.6s cubic-bezier(.2,.8,.2,1) both` }} />
        <path d="M16 210V104l34-18v18l34-18v18l34-18v18l34-18v18h132v106Z" fill="#1F1A30" />
        {WIN.map((w, i) => (
          <rect key={i} x={w.x} y={w.y} width="16" height="12" rx="2"
            style={{ animation: `${morning ? 'win-on' : 'win-off'} 400ms ease ${300 + w.d * 60}ms both` }} />
        ))}
        <rect y="210" width="300" height="20" fill="#110F1A" />
      </svg>
      <h2 className="mt-8 text-[34px] leading-tight font-extrabold text-zinc-50">{morning ? 'The workshop is open.' : 'Lights out.'}</h2>
      <p className="mt-3 text-zinc-300 max-w-xs">
        {morning ? "Today's chapter is unlocked. Jack's already at the bench." : unlocked ? "Phone down. Tomorrow's chapter is unlocked and waiting at 5." : 'Phone down now. Tomorrow, beat 9:45 to unlock the chapter the moment you wake.'}
      </p>
      <button onClick={onDone} className="mt-10 h-14 px-8 rounded-2xl bg-zinc-50 text-zinc-950 font-bold active:scale-95 transition">
        {morning ? "Read today's chapter" : 'Good night'}
      </button>
    </div>
  )
}
