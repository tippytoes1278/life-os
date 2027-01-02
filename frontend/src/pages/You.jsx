import { useState, useEffect } from 'react'
import { api } from '../lib/api'
import { localDateStr, weekDays } from '../lib/date'
import { useProfile } from '../lib/profile'
import Progress from './Progress'
import GetToKnow from '../modules/get-to-know/GetToKnow'
import Setup from '../modules/setup/Setup'
import { getPlan, quiet } from '../lib/plan'
import BuildMap from '../modules/progress/BuildMap'
import WeekSummary from '../modules/weekly-review/WeeklyReview'
import ReviewCard from '../modules/weekly-review/ReviewCard'
import WeightGraph from '../modules/daily-checkin/WeightGraph'
import CheckinHistory from '../modules/daily-checkin/CheckinHistory'
import CheckinFlow from '../modules/daily-checkin/CheckinFlow'
import { account } from '../lib/account'
import AccountPanel from '../modules/account/AccountPanel'
import Help from '../modules/help/Help'
import Inbox from '../modules/help/Inbox'
import Icon from '../components/Icon'
import Toast from '../components/Toast'

const VIEWS = [{ id: 'week', label: 'Week' }, { id: 'photos', label: 'Photos' }]

// Your plan, your week and your numbers
export default function You({ focus, onTour }) {
  const [view, setView]     = useState('week')
  const [asking, setAsking] = useState(false)
  const [weigh, setWeigh]   = useState(false)
  const [data, setData]     = useState(null) // { checkins, fitness }
  const [error, setError]   = useState('')
  const [saved, setSaved]   = useState(false)
  const [help, setHelp]     = useState(focus === 'help')
  const profile = useProfile()
  useEffect(() => { if (focus === 'help') setHelp(true) }, [focus])

  const load = () => Promise.all([api('checkins'), api('fitness?limit=60')]).then(([checkins, fitness]) => { setData({ checkins, fitness }); setError('') })
    .catch(() => setError("Your week couldn't load. Check your connection and reopen this tab."))
  useEffect(() => { load() }, [])
  useEffect(() => { if (!saved) return; const t = setTimeout(() => setSaved(false), 4000); return () => clearTimeout(t) }, [saved])

  async function saveWeight(body) {
    try { await api('checkins/weight', { method: 'POST', body }) } catch { return false }
    navigator.vibrate?.([10, 40, 20]); setWeigh(false); setSaved(true); load()
  }

  const monday = weekDays()[0].key
  const week = (rows) => rows.filter((r) => localDateStr(new Date(r.logged_at)) >= monday)
  const jackPlans = profile && (profile.answers.setup || !getPlan().meals.length) // set up by Jack, or not set up yet
  const weight = Number(data?.checkins.find((c) => c.weight_kg)?.weight_kg) || null
  return (
    <div className="screen">
      <header className="h-9 flex items-center justify-between"><h1 className="title">You</h1>
        {!quiet() && <div role="tablist" className="flex rounded-full bg-tint p-[3px]">
          {VIEWS.map((v) => <button key={v.id} role="tab" aria-selected={view === v.id} onClick={() => setView(v.id)} className={`tap h-8 px-3.5 rounded-full font-bold ${view === v.id ? 'bg-deep text-white' : 'text-zinc-50'}`}>{v.label}</button>)}
        </div>}</header>

      <Inbox />
      {view === 'photos' ? <Progress /> : (
        <>
          {error && <p role="alert" className="alert mt-3.5">{error}</p>}
          {!quiet() && <BuildMap weight={weight} onWeigh={() => setWeigh(true)} />}
          {data ? <WeekSummary checkins={week(data.checkins)} fitness={week(data.fitness)} /> : !error && <div className="mt-3.5 h-64 rounded-[18px] bg-tint animate-pulse" />}
          <ReviewCard />
          {data && !quiet() && <WeightGraph entries={data.checkins} />}
          {data && <CheckinHistory entries={data.checkins} />}
        </>
      )}
      {profile && (
        <button onClick={() => setAsking(true)} className="tap panel mt-3 w-full px-3.5 h-[52px] flex items-center text-left text-zinc-50">
          <span className="flex-1"><b className="block text-[14px]">{jackPlans ? (profile.completed ? 'Change my setup' : 'Set up my plan') : 'About you'}</b><span className="block text-[12px] text-zinc-400">{jackPlans ? (profile.completed ? 'Age, health, food, training and goal' : 'Six short screens, then Jack writes it') : profile.completed ? 'See or change your answers' : 'Eight short questions'}</span></span><Icon name="right" className="w-4 h-4" />
        </button>
      )}
      <button onClick={() => setHelp(true)} className="tap panel mt-3 w-full px-3.5 h-[52px] flex items-center text-left text-zinc-50">
        <span className="flex-1"><b className="block text-[14px]">Help</b><span className="block text-[12px] text-zinc-400">Practice day, questions{account()?.owner ? '' : ', send a message'}</span></span><Icon name="right" className="w-4 h-4" />
      </button>
      <AccountPanel />
      {help && <Help onTour={onTour} onClose={() => setHelp(false)} />}
      {asking && jackPlans && <Setup from={profile.completed ? profile.answers : null} onClose={() => setAsking(false)} />}
      {asking && !jackPlans && <GetToKnow initial={profile.answers} redo={profile.completed} onClose={() => setAsking(false)} />}
      {weigh && <CheckinFlow kind="weigh" lastWeight={weight} onSave={saveWeight} onClose={() => setWeigh(false)} />}
      {saved && <Toast text="Weight saved" />}
    </div>
  )
}
