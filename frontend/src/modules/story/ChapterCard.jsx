import { useMemo } from 'react'

// The day's one orchestrated moment: the first time you open today's chapter, it writes itself in.
function firstReadToday(key) {
  try {
    if (localStorage.getItem('read_chapter') === key) return false
    localStorage.setItem('read_chapter', key)
    return true
  } catch { return false }
}

export default function ChapterCard({ chapter, unlocked, onUnlock }) {
  const reveal = useMemo(() => (chapter ? firstReadToday(`${chapter.chapter_date}:${unlocked}`) : false), [chapter, unlocked])
  if (!chapter) return null
  const paras = chapter.body.split(/\n+/).filter(Boolean)

  return (
    <article className="px-1">
      <p className="text-sm text-zinc-400">Episode {chapter.episode}</p>
      <h2 className="mt-1 text-[32px] leading-[1.05] font-extrabold text-zinc-50">{chapter.title}</h2>
      <div className="mt-5 space-y-4 font-story text-[19px] leading-[1.6] text-zinc-200 max-w-[34em]">
        {paras.map((p, i) => (
          <p key={i} className={reveal ? 'animate-line-in' : undefined} style={reveal ? { animationDelay: `${300 + i * 450}ms` } : undefined}>{p}</p>
        ))}
      </div>
      {!unlocked && (
        <button onClick={onUnlock}
          className="mt-6 w-full h-14 rounded-2xl bg-zinc-50 text-zinc-950 font-bold text-base active:scale-[.98] transition">
          Unlock with your morning check-in
        </button>
      )}
    </article>
  )
}
