import { useState, useEffect, useMemo } from 'react'
import Full from '../../components/Full'
import Jack from '../../components/Jack'
import Icon from '../../components/Icon'
import { chapterPages } from './pages'

// The camera moves in on Jack as the chapter goes on: [scale, how far up he moves]
const SHOTS = [[1, 0], [1.25, 4], [1.6, 9], [2, 14]]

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
    <Full label={`Episode ${chapter.episode}: ${chapter.title}`} bg="#14211A" color="#fff" className="h-full min-h-[520px] overflow-hidden" onEscape={onClose}>
      <span className="absolute left-1/2 bottom-[-60px] w-[380px] h-[380px] -ml-[190px] rounded-full bg-acc transition-transform duration-700" style={{ transform: `scale(${0.7 + k * 0.16})` }} aria-hidden="true" />
      <Jack face physique={physique} className="absolute left-1/2 bottom-0 h-[46%] w-[360px] -ml-[180px] origin-bottom transition-transform duration-700" style={{ transform: `scale(${SHOTS[k][0]}) translateY(${SHOTS[k][1]}%)` }} />
      <button aria-label="Previous page" onClick={prev} className="absolute left-0 top-20 bottom-[90px] w-1/3" />
      <button aria-label="Next page" onClick={next} className="absolute right-0 top-20 bottom-[90px] w-2/3" />
      <div className="absolute inset-x-0 top-0 px-3.5 pointer-events-none" style={{ paddingTop: 'calc(10px + env(safe-area-inset-top))' }}>
        <div className="flex gap-1" role="img" aria-label={`Page ${i + 1} of ${pages.length}`}>{pages.map((_, j) => <span key={j} className={`flex-1 h-[3px] rounded-full ${j <= i ? 'bg-white' : 'bg-white/30'}`} />)}</div>
        <div className="flex items-center"><span className="flex-1 text-white/80 truncate">Episode {chapter.episode}: {chapter.title}</span>
          <button onClick={onClose} aria-label="Close" className="tap w-11 h-11 -mr-2 grid place-items-center pointer-events-auto"><Icon name="close" className="w-5 h-5" /></button></div>
        <div key={i} aria-live="polite" className="pt-1 animate-page-in">
          {page.mission && <p className="mb-1 font-bold text-[#FF8A66]">Today's mission</p>}
          <p className="text-[19px] leading-[1.35] font-medium">{page.text}</p>
        </div>
      </div>
      <button onClick={next} className="chunk chunk-white absolute inset-x-4 h-12 rounded-[16px] text-[15px]" style={{ bottom: 'calc(18px + env(safe-area-inset-bottom))' }}>{last ? (page.mission ? 'Take the mission' : 'Done') : 'Next'}</button>
    </Full>
  )
}
