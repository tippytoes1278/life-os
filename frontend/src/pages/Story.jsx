import { useState, useEffect } from 'react'
import { api } from '../lib/api'
import { usePush } from '../hooks/usePush'
import { reaction } from '../modules/jack/jackLogic'
import JackChat from '../modules/jack/JackChat'
import ChapterCover from '../modules/story/ChapterCover'
import ChapterReader from '../modules/story/ChapterReader'
import PastChapters from '../modules/story/PastChapters'
import Tonight from '../modules/story/Tonight'
import { chapterRead, markRead } from '../modules/story/read'

// The Jack tab: talk to your coach, then today's chapter
export default function Story({ onNavigate, focus }) {
  const [data, setData]   = useState(null)
  const [body, setBody]   = useState(null)
  const [error, setError] = useState('')
  const [open, setOpen]   = useState(null) // the chapter being read
  const push = usePush()

  useEffect(() => {
    api('story/jack').then(setBody).catch(() => {})
    api('story/today').then((d) => { setData(d); if (focus === 'chapter' && d.unlocked) setOpen(d.chapter) })
      .catch(() => setError("Today's chapter couldn't load. Check your connection and reopen the app."))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const chapter = data?.chapter
  const done = () => { if (open.chapter_date === chapter?.chapter_date) markRead(chapter.chapter_date); setOpen(null) }
  const back = (data?.avatar?.gapDays ?? 0) > 2
  return (
    <div className="screen">
      <h1 className="title">Jack</h1>
      <JackChat physique={body?.physique} opener={back ? 'Welcome back. Nothing to catch up on. We start from today.' : body ? reaction(body.today) : "I'm here. What do you need?"} />

      {error && <p role="alert" className="alert mt-3.5">{error}</p>}
      {!data && !error && <div className="mt-3.5 h-[340px] rounded-[30px] bg-tint grid place-items-center animate-pulse"><p className="font-bold text-zinc-400">Writing today's chapter…</p></div>}
      {data && (
        <>
          <ChapterCover chapter={chapter} unlocked={data.unlocked} read={chapterRead(chapter.chapter_date)} physique={body?.physique} onOpen={() => setOpen(chapter)} onUnlock={() => onNavigate('today:morning')} />
          {chapter.mission && (
            <section className="mt-3.5 rounded-[26px] bg-sun text-ink px-5 py-[18px]">
              <h2 className="text-[15px] font-extrabold tracking-normal">Today's mission</h2><p className="mt-1 text-xl leading-tight font-extrabold">{chapter.mission}</p>
            </section>
          )}
          <Tonight today={data.avatar?.today} shutdown={data.shutdown} onGo={() => onNavigate('today:evening')} />
        </>
      )}
      {push.status === 'off' && <button onClick={push.enable} className="quiet mt-3 w-full min-h-[56px] px-4 rounded-[22px]">Turn on 5am chapters and the 9:45 nudge</button>}
      {push.status === 'blocked' && <p className="mt-3 px-1 text-sm text-zinc-400">Notifications are blocked. Allow them for this app in your phone's settings, then reopen it.</p>}
      {data && <PastChapters today={chapter.chapter_date} onOpen={setOpen} />}
      {open && <ChapterReader chapter={open} physique={body?.physique} onDone={done} onClose={() => setOpen(null)} />}
    </div>
  )
}
