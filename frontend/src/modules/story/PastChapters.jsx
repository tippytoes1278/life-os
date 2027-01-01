import { useState, useEffect } from 'react'
import { api } from '../../lib/api'

// Earlier chapters; tap one to read it again
export default function PastChapters({ today, onOpen }) {
  const [rows, setRows] = useState([])
  useEffect(() => { api('story/chapters').then((r) => setRows(r.filter((c) => c.chapter_date !== today))).catch(() => {}) }, [today])
  if (!rows.length) return null
  return (
    <section>
      <h2 className="head">Earlier chapters</h2>
      <div className="row gap-2">
        {rows.map((c) => (
          <button key={c.chapter_date} onClick={() => onOpen(c)} aria-label={`Episode ${c.episode}: ${c.title}`} className="tap shrink-0 w-[104px] h-[92px] rounded-[16px] bg-tint p-2.5 text-left flex flex-col justify-between text-zinc-50">
            <b className="num text-[19px] leading-none">{c.episode}</b><span className="text-[12px] leading-tight line-clamp-3">{c.title}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
