import { useState, useEffect, useMemo } from 'react'
import Full from '../../components/Full'
import Jack from '../../components/Jack'
import Workshop from '../../components/Workshop'
import Icon from '../../components/Icon'
import { chapterPages } from './pages'

// The sky warms up as the chapter goes on
const SKIES = ['linear-gradient(180deg,#25105E,#7B22D9 60%,#D9166F)', 'linear-gradient(180deg,#5A169E,#C4177F 60%,#FF5A4A)', 'linear-gradient(180deg,#A3178C,#D92A55 60%,#E0562B)', 'linear-gradient(180deg,#B8125F,#CF3A35 60%,#FF8A2B)']
const SUN = [[58, 62], [38, 50], [20, 42], [16, 36]]

// Today's chapter, one page per tap, like stories: right side goes on, left side goes back
export default function ChapterReader({ chapter, physique, onDone, onClose }) {
  const pages = useMemo(() => chapterPages(chapter), [chapter])
  const [i, setI] = useState(0)
  const last = i === pages.length - 1, page = pages[i]
  const k = last ? 3 : Math.min(2, Math.floor((i / Math.max(1, pages.length - 1)) * 3))
  const next = () => (last ? onDone() : setI(i + 1))
  const prev = () => setI(Math.max(0, i - 1))
  useEffect(() => {
    const keys = (e) => { if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft') prev() }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  })

  return (
    <Full label={`Episode ${chapter.episode}: ${chapter.title}`} bg={SKIES[k]} className="h-full min-h-[600px] overflow-hidden" onEscape={onClose}>
      <span className="absolute w-[260px] h-[260px] rounded-full bg-sun transition-all duration-700" style={{ left: `${SUN[k][0]}%`, top: `${SUN[k][1]}%` }} aria-hidden="true" />
      <Workshop className="h-[240px]" />
      <div className="absolute left-1/2 bottom-[92px] w-[300px] h-[300px] -ml-[150px]" aria-hidden="true"><Jack physique={physique} /></div>
      <div className="absolute inset-x-0 bottom-0 h-[112px] bg-[#5B1469]" />
      <button aria-label="Previous page" onClick={prev} className="absolute left-0 top-20 bottom-[112px] w-1/3" />
      <button aria-label="Next page" onClick={next} className="absolute right-0 top-20 bottom-[112px] w-2/3" />

      <div className="absolute inset-x-0 top-0 px-3 pointer-events-none" style={{ paddingTop: 'calc(12px + env(safe-area-inset-top))' }}>
        <div className="flex gap-1" role="img" aria-label={`Page ${i + 1} of ${pages.length}`}>{pages.map((_, j) => <span key={j} className={`flex-1 h-[5px] rounded-full ${j <= i ? 'bg-white' : 'bg-white/35'}`} />)}</div>
        <div className="flex items-center pl-2">
          <span className="flex-1 text-[15px] font-extrabold truncate">Episode {chapter.episode}: {chapter.title}</span>
          <button onClick={onClose} aria-label="Close" className="tap w-12 h-12 grid place-items-center pointer-events-auto"><Icon name="close" weight={3} /></button>
        </div>
        <div key={i} aria-live="polite" className="px-2 pt-2 animate-page-in">
          {page.mission && <p className="mb-1 text-lg font-extrabold">Today's mission</p>}
          <p className={`font-extrabold tracking-tight leading-[1.18] ${page.text.length > 130 ? 'text-[24px]' : page.text.length > 90 ? 'text-[27px]' : 'text-[31px]'}`}>{page.text}</p>
        </div>
      </div>
      <button onClick={next} className="chunk chunk-white absolute inset-x-4 h-[62px] rounded-[22px] text-lg" style={{ '--edge': '#2C0834', bottom: 'calc(26px + env(safe-area-inset-bottom))' }}>{last ? (page.mission ? 'Take the mission' : 'Done') : 'Next'}</button>
    </Full>
  )
}
