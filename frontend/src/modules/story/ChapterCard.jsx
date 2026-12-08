export default function ChapterCard({ chapter, unlocked, onUnlock }) {
  if (!chapter) return null
  return (
    <article className="rounded-3xl bg-gradient-to-b from-zinc-900 to-zinc-950 border border-zinc-800 p-5">
      <p className="text-[10px] uppercase tracking-[0.25em] text-violet-400 font-semibold">Season 1 · Episode {chapter.episode}</p>
      <h2 className="text-xl font-bold text-zinc-50 mt-1 mb-3">{chapter.title}</h2>
      <div className="space-y-3 text-[15px] leading-relaxed text-zinc-300 whitespace-pre-line">{chapter.body}</div>
      {!unlocked && (
        <button onClick={onUnlock}
          className="mt-4 w-full rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold py-3">
          🔒 Do your morning check-in to unlock the chapter
        </button>
      )}
      {chapter.mission && (
        <div className="mt-4 rounded-xl bg-zinc-800/60 px-4 py-3">
          <p className="text-[10px] uppercase tracking-widest text-amber-400 font-semibold mb-1">Today's mission</p>
          <p className="text-sm text-zinc-100">{chapter.mission}</p>
        </div>
      )}
    </article>
  )
}
