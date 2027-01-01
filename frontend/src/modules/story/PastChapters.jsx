import { useState, useEffect } from 'react'
import { api } from '../../lib/api'

const LOOKS = ['bg-gym text-white', 'bg-sun text-ink', 'bg-lifestyle text-ink', 'bg-violet text-white', 'bg-orange text-ink']

// Earlier chapters as covers; tap one to read it again
export default function PastChapters({ today, onOpen }) {
  const [rows, setRows] = useState([])
  useEffect(() => { api('story/chapters').then((r) => setRows(r.filter((c) => c.chapter_date !== today))).catch(() => {}) }, [today])
  if (!rows.length) return null
  return (
    <section>
      <h2 className="head">Earlier chapters</h2>
      <div className="row gap-2.5">
        {rows.map((c, i) => (
          <button key={c.chapter_date} onClick={() => onOpen(c)} aria-label={`Episode ${c.episode}: ${c.title}`}
            className={`tap shrink-0 w-32 h-44 rounded-[22px] p-3.5 text-left flex flex-col justify-between ${LOOKS[i % LOOKS.length]}`}>
            <span className="text-[44px] leading-none font-black">{c.episode}</span><span className="text-base leading-tight font-extrabold line-clamp-3">{c.title}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
