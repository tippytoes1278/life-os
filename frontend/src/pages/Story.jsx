import { useState, useEffect } from 'react'
import { api } from '../lib/api'
import { usePush } from '../hooks/usePush'
import { useRenders, loadRenders } from '../hooks/useJack'
import { reaction } from '../modules/jack/jackLogic'
import AvatarStudio from '../modules/jack/AvatarStudio'
import JackChat from '../modules/jack/JackChat'
import ChapterCover from '../modules/story/ChapterCover'
import ChapterReader from '../modules/story/ChapterReader'
import PastChapters from '../modules/story/PastChapters'
import Tonight from '../modules/story/Tonight'
import { chapterRead, markRead } from '../modules/story/read'

const BODIES = 16 // body pictures in a finished set

// The Jack tab: talk to your coach, then today's chapter
export default function Story({ onNavigate, focus }) {
  const [data, setData]   = useState(null)
  const [body, setBody]   = useState(null)
  const [error, setError] = useState('')
  const [open, setOpen]   = useState(null) // the chapter being read
  const [studio, setStudio] = useState(false)
  const push = usePush(), renders = useRenders()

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
      <JackChat physique={body?.physique} opener={back ? 'Welcome back. Nothing to catch up on. We start from today.' : body ? reaction(body.today) : "I'm here. What do you need?"} />

      {error && <p role="alert" className="alert mt-3">{error}</p>}
      {!data && !error && <div className="panel mt-3 h-[150px] grid place-items-center animate-pulse"><p className="text-zinc-400">Writing today's chapter…</p></div>}
      {data && (
        <>
          <ChapterCover chapter={chapter} unlocked={data.unlocked} read={chapterRead(chapter.chapter_date)} physique={body?.physique} onOpen={() => setOpen(chapter)} onUnlock={() => onNavigate('today:morning')} />
          <Tonight today={data.avatar?.today} shutdown={data.shutdown} onGo={() => onNavigate('today:evening')} />
        </>
      )}
      {push.status === 'off' && <button onClick={push.enable} className="quiet mt-2 w-full min-h-[46px] px-4 rounded-[16px]">Turn on 5am chapters and the 9:45 nudge</button>}
      {push.status === 'blocked' && <p className="mt-2 text-[12px] text-zinc-400">Notifications are blocked. Allow them for this app in your phone's settings, then reopen it.</p>}
      {data && <PastChapters today={chapter.chapter_date} onOpen={setOpen} />}
      {renders.filter((r) => r.kind === 'body').length < BODIES && <button onClick={() => setStudio(true)} className="tap mt-3 w-full h-11 font-bold text-acc">{renders.length ? 'Finish your Jack' : 'Make Jack look like you'}</button>}
      {studio && <AvatarStudio onClose={() => setStudio(false)} onDone={loadRenders} />}
      {open && <ChapterReader chapter={open} physique={body?.physique} onDone={done} onClose={() => setOpen(null)} />}
    </div>
  )
}
